"""Several invitations in one account, each with its own content, photos, replies and plan."""
from concurrent.futures import ThreadPoolExecutor

import pytest
import requests

import server
from test_plans import SOON, view
from test_security import API, BASE, User, new_ip, photo, rsvp, verify_body


class Invite:
    """One invitation of a user; every call says which one it is for."""
    def __init__(self, user, event_type="birthday", id=None):
        self.user = user
        if not id:
            r = user.call("POST", "/invitations", json={"event_type": event_type})
            assert r.status_code == 200, r.text
            id = r.json()["id"]
        self.id = id

    def call(self, method, path, user=None, **kw):
        return (user or self.user).call(method, path, params={"invitation": self.id}, **kw)

    def save(self, section, data):
        return self.call("PUT", "/wedding/content", json={"section": section, "data": data})

    def name(self, first, second=""):
        assert self.save("hero", {"bride_name": first, "groom_name": second, "wedding_date": SOON}).status_code == 200
        return self

    def get(self):
        return self.call("GET", "/wedding").json()

    def free(self):
        r = self.call("POST", "/wedding/publish", json={"plan": "free"})
        assert r.status_code == 200, r.text
        return r.json()["slug"]

    def buy(self, plan):
        order = self.call("POST", "/payments/create-order", json={"plan": plan}).json()
        r = self.user.call("POST", "/payments/verify", json=verify_body(order["order_id"]))
        assert r.status_code == 200, r.text
        return order["amount"] // 100, r.json()["wedding"]

    def upload(self):
        r = self.call("POST", "/upload", files={"file": ("a.jpg", photo())})
        assert r.status_code == 200, r.text
        return r.json()["url"]

    def delete(self, user=None):
        return (user or self.user).call("DELETE", f"/invitations/{self.id}", json={"confirm": "DELETE"})


def pair():
    """An account with its first invitation and a second one."""
    u = User()
    first = Invite(u, id=u.call("GET", "/wedding").json()["id"]).name("Mira", "Dev")
    return u, first, Invite(u, "birthday").name("Zoya")


def seen(url):
    return requests.get(BASE + url).status_code


def test_each_keeps_its_own_content():
    u, first, second = pair()
    assert first.get()["content"]["event_type"] == "wedding" and second.get()["content"]["event_type"] == "birthday"
    listed = u.call("GET", "/invitations").json()
    assert [(i["title"], i["event_type"], i["plan"]) for i in listed] == [("Zoya", "birthday", None), ("Mira & Dev", "wedding", None)]
    assert Invite(u, "party").get()["content"]["hero"]["bride_name"] == "Diwali Night"
    assert u.call("GET", "/invitations").json()[0]["title"] == ""  # sample names are not shown as real


def test_nobody_else_can_reach_an_invitation(database):
    _, _, mine = pair()
    thief = User()
    thief.call("GET", "/wedding")
    slug = mine.free()
    rsvp(slug)
    reply = mine.call("GET", "/wedding/rsvps").json()[0]["id"]
    calls = [
        ("GET", "/wedding", {}), ("GET", "/wedding/rsvps", {}), ("GET", "/wedding/stats", {}), ("GET", "/wedding/guest-list.csv", {}),
        ("PUT", "/wedding/content", {"json": {"section": "gallery", "data": []}}), ("POST", "/wedding/publish", {"json": {"plan": "free"}}),
        ("POST", "/payments/create-order", {"json": {"plan": "classic"}}), ("DELETE", f"/wedding/rsvps/{reply}", {}),
        ("POST", "/upload", {"files": {"file": ("a.jpg", photo())}}),
    ]
    for method, path, kw in calls:
        assert mine.call(method, path, user=thief, **kw).status_code == 404, path
    assert mine.delete(user=thief).status_code == 404
    assert mine.call("GET", "/wedding", headers={"Authorization": "none"}).status_code == 401
    assert requests.get(f"{API}/invitations", headers={"X-Forwarded-For": new_ip()}).status_code == 401
    assert len(mine.call("GET", "/wedding/rsvps").json()) == 1
    assert database.weddings.count_documents({"owner_id": thief.id}) == 1


def test_publishing_one_keeps_the_others_photos_private():
    _, first, second = pair()
    a, b = first.upload(), second.upload()
    first.save("gallery", [{"image": a}]), second.save("gallery", [{"image": b}])
    first.free()
    assert (seen(a), seen(b)) == (200, 404)
    second.buy("premium")
    assert (seen(a), seen(b)) == (200, 200)


def test_plans_and_payments_are_separate():
    _, first, second = pair()
    assert first.buy("classic")[0] == 799
    assert second.get()["plan"] is None
    paid, w = second.buy("premium")
    assert paid == 1499 and w["id"] == second.id and w["plan"] == "premium"  # no upgrade price from the other one
    assert first.get()["plan"] == "classic"
    assert first.buy("premium")[0] == 700


def test_replies_go_to_the_right_invitation():
    u, first, second = pair()
    a, b = first.free(), second.free()
    rsvp(a), rsvp(b), rsvp(b)
    assert [len(i.call("GET", "/wedding/rsvps").json()) for i in (first, second)] == [1, 2]
    assert [i["rsvps"] for i in u.call("GET", "/invitations").json()] == [2, 1]


def test_deleting_one_leaves_the_other(database):
    u, first, second = pair()
    own, shared = second.upload(), second.upload()
    second.save("gallery", [{"image": own}, {"image": shared}])
    first.save("gallery", [{"image": shared}])
    a, b = first.free(), second.free()
    rsvp(a), rsvp(b)
    assert u.call("DELETE", f"/invitations/{second.id}", json={"confirm": "yes"}).status_code == 422
    assert second.delete().status_code == 200
    assert second.call("GET", "/wedding").status_code == 404 and view(b).status_code == 404
    assert database.rsvps.count_documents({"wedding_id": second.id}) == 0
    assert (seen(own), seen(shared)) == (404, 200)  # the first invitation still shows it
    assert view(a).status_code == 200 and len(first.call("GET", "/wedding/rsvps").json()) == 1


def test_removing_a_shared_photo_keeps_it_for_the_other():
    _, first, second = pair()
    url = first.upload()
    first.save("gallery", [{"image": url}]), second.save("gallery", [{"image": url}])
    second.free()
    assert seen(url) == 200
    first.save("gallery", [])
    assert seen(url) == 200
    second.save("gallery", [])
    assert seen(url) == 404


def test_cannot_delete_while_a_payment_is_open(database):
    _, _, second = pair()
    order = second.call("POST", "/payments/create-order", json={"plan": "classic"}).json()["order_id"]
    assert second.delete().status_code == 409
    database.payments.update_one({"_id": order}, {"$set": {"created_at": "2020-01-01T00:00:00+00:00"}})
    assert second.delete().status_code == 200


def test_limit_on_unpaid_invitations():
    u, first, second = pair()
    with ThreadPoolExecutor(6) as pool:
        codes = list(pool.map(lambda _: u.call("POST", "/invitations", json={"event_type": "party"}).status_code, range(6)))
    assert codes.count(200) <= 1 and set(codes) <= {200, 409}
    assert len(u.call("GET", "/invitations").json()) <= 3
    first.buy("classic")
    assert u.call("POST", "/invitations", json={"event_type": "party"}).status_code == 200


def test_old_drafts_do_not_stop_a_purchase(monkeypatch):
    monkeypatch.setattr(server, "FREE_PLAN_OPEN", False)
    u, *_ = pair()
    made = [u.call("POST", "/invitations", json={"event_type": "party"}).status_code for _ in range(19)]
    assert made == [200] * 18 + [409]  # 20 in all
    assert len(u.call("GET", "/invitations").json()) == 20


@pytest.mark.parametrize("bad", ["", "hacked", None, {"$gt": ""}])
def test_unknown_events_are_refused(bad):
    assert User().call("POST", "/invitations", json={"event_type": bad}).status_code == 422


def test_older_uploads_stay_with_the_first_invitation(database):
    u = User()
    first = Invite(u, id=u.call("GET", "/wedding").json()["id"]).name("Mira", "Dev")
    url = first.upload()
    first.save("gallery", [{"image": url}])
    database["fs.files"].update_many({"metadata.owner_id": u.id}, {"$unset": {"metadata.wedding_id": ""}})  # as stored before
    second = Invite(u).name("Zoya")
    second.free()
    assert seen(url) == 404  # still a private draft
    assert second.delete().status_code == 200
    first.free()
    assert seen(url) == 200


def test_deleting_the_last_one_starts_fresh():
    u = User()
    only = Invite(u, id=u.call("GET", "/wedding").json()["id"]).name("Mira", "Dev")
    assert only.delete().status_code == 200
    assert u.call("GET", "/invitations").json() == []
    assert u.call("GET", "/wedding").json()["id"] != only.id


def test_deleting_the_account_erases_all(database):
    from test_security import PASSWORD
    u, first, second = pair()
    url = second.upload()
    rsvp(second.free())
    assert u.call("DELETE", "/account", json={"confirm": "DELETE", "password": PASSWORD}).status_code == 200
    assert database.weddings.count_documents({"owner_id": u.id}) == 0
    assert database.rsvps.count_documents({"wedding_id": second.id}) == 0 and seen(url) == 404
