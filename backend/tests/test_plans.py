"""Free, Classic and Premium: prices, limits, upgrades and going offline."""
import csv
import io
import os
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone

import re
from pathlib import Path

import pytest
import requests

import plans
import server
from test_security import API, BASE, User, new_ip, photo, rsvp, verify_body, webhook

SOON = (date.today() + timedelta(days=30)).isoformat()
MP3, MP4 = b"ID3" + b"0" * 2000, b"\x00\x00\x00\x18ftypmp42" + b"0" * 2000


def day(offset):
    return (datetime.now(timezone.utc).date() + timedelta(days=offset)).isoformat()


def couple(when=SOON):
    u = User()
    u.save("hero", {"bride_name": "Mira", "groom_name": "Dev", "wedding_date": f"{when}T18:00" if when else ""})
    return u


def free(u=None):
    u = u or couple()
    r = u.call("POST", "/wedding/publish", json={"plan": "free"})
    assert r.status_code == 200, r.text
    return u, r.json()["slug"]


def buy(u, plan):
    order = u.call("POST", "/payments/create-order", json={"plan": plan})
    assert order.status_code == 200, order.text
    r = u.call("POST", "/payments/verify", json=verify_body(order.json()["order_id"]))
    assert r.status_code == 200, r.text
    return order.json()["amount"] // 100, r.json()["wedding"]


def site(u):
    return u.call("GET", "/wedding").json()


def view(slug):
    return requests.get(f"{API}/public/wedding/{slug}", headers={"X-Forwarded-For": new_ip()})


def pictures(n):
    return [{"image": f"https://example.com/{i}.jpg"} for i in range(n)]


def upload(u, data):
    return u.call("POST", "/upload", files={"file": ("f", data)})


def test_free_site_goes_live_with_branding():
    u, slug = free()
    w = site(u)
    assert slug.startswith("mira-dev-") and w["plan"] == "free" and w["is_live"] and not w["is_paid"]
    assert view(slug).json()["branding"] is True
    assert [(o["plan"], o["due"]) for o in w["offers"]] == [("classic", 799), ("premium", 1499)]


@pytest.mark.parametrize("section,data,words", [
    ("gallery", pictures(4), "3 photos"), ("theme", "emerald", "Royal Mandap"),
    ("music", {"enabled": True, "track_url": "https://example.com/a.mp3"}, "music"),
    ("hero", {"background_type": "video", "wedding_date": SOON}, "video"), ("hero", {"wedding_date": ""}, "date"),
    ("hero", {"wedding_date": day(-5)}, "passed"),
])
def test_free_limits(section, data, words):
    draft = couple()
    assert draft.save(section, data).status_code == 200  # designing is not limited
    r = draft.call("POST", "/wedding/publish", json={"plan": "free"})
    assert r.status_code == 409 and words in r.json()["detail"]
    assert site(draft)["plan"] is None
    if words != "passed":  # moving the date is always allowed
        live, _ = free()
        r = live.save(section, data)
        assert r.status_code == 402 and words in r.json()["detail"]


def test_photo_limit_covers_story_and_gallery_together():
    u, _ = free()
    assert u.save("gallery", pictures(2)).status_code == 200
    assert u.save("story", [{"title": "a", **pictures(1)[0]}]).status_code == 200
    assert u.save("story", [{"title": "a", **p} for p in pictures(2)]).status_code == 402
    assert u.save("story", [{"title": "no photo"}] * 5).status_code == 200


def test_saving_at_the_same_time_cannot_beat_the_limit():
    u, _ = free()
    jobs = [("gallery", pictures(3)), ("story", pictures(3))] * 3
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda j: u.save(*j), jobs))
    assert plans.count_photos(site(u)["content"]) <= 3


def test_customer_over_a_limit_can_still_remove_photos(database):
    u = couple()
    u.pay(database)  # paid before plans existed
    assert site(u)["plan"] == "premium" and site(u)["offers"] == []
    database.weddings.update_one({"owner_id": u.id}, {"$set": {"content.gallery": pictures(150)}})
    assert u.save("gallery", pictures(149)).status_code == 200
    assert u.save("gallery", pictures(151)).status_code == 402


def test_uploads_follow_the_plan():
    u, _ = free()
    assert upload(u, MP3).status_code == 402 and upload(u, MP4).status_code == 402
    buy(u, "classic")
    assert upload(u, MP3).status_code == 200
    r = upload(u, MP4)
    assert r.status_code == 402 and "Premium" in r.json()["detail"]
    buy(u, "premium")
    assert upload(u, MP4).status_code == 200


def test_free_photos_are_public_but_count_as_unpaid(database):
    u = couple()
    path = BASE + upload(u, photo()).json()["url"]
    assert requests.get(path).status_code == 404
    free(u)
    assert requests.get(path).status_code == 200
    after = upload(u, photo()).json()
    assert requests.get(BASE + after["url"]).status_code == 200
    unpaid = {"metadata.owner_id": u.id, "metadata.draft": {"$exists": True}}
    assert database["fs.files"].count_documents(unpaid) == 2
    buy(u, "classic")
    assert database["fs.files"].count_documents(unpaid) == 0


def test_upgrades_cost_the_difference_and_keep_the_link():
    u, slug = free()
    paid, w = buy(u, "classic")
    assert paid == 799 and w["plan"] == "classic" and w["slug"] == slug
    assert view(slug).json()["branding"] is False
    assert [(o["plan"], o["due"]) for o in w["offers"]] == [("premium", 700)]
    paid, w = buy(u, "premium")
    assert paid == 700 and w["plan"] == "premium" and w["slug"] == slug and w["offers"] == []
    for plan in ("classic", "premium"):
        assert u.call("POST", "/payments/create-order", json={"plan": plan}).json() == {"already_paid": True}
    assert u.call("POST", "/wedding/publish", json={"plan": "free"}).json()["plan"] == "premium"


def test_replayed_payment_counts_once(database):
    u = couple()
    order = u.call("POST", "/payments/create-order", json={"plan": "classic"}).json()["order_id"]
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda _: webhook(order, amount=79900), range(6)))
    assert database.weddings.find_one({"owner_id": u.id})["paid_total"] == 799
    assert site(u)["plan"] == "classic"
    buy(u, "premium")
    assert u.call("POST", "/payments/verify", json=verify_body(order)).json()["wedding"]["plan"] == "premium"


def test_cheap_order_cannot_unlock_premium():
    u = couple()
    order = u.call("POST", "/payments/create-order", json={"plan": "classic"}).json()["order_id"]
    r = u.call("POST", "/payments/verify", json={**verify_body(order), "plan": "premium"})
    assert r.json()["wedding"]["plan"] == "classic"
    other = couple()
    order = other.call("POST", "/payments/create-order", json={"plan": "premium"}).json()["order_id"]
    assert webhook(order, amount=79900) == 200 and site(other)["plan"] is None


def test_paying_two_open_orders_is_flagged_for_refund(caplog):
    u = couple()
    a = u.call("POST", "/payments/create-order", json={"plan": "classic"}).json()["order_id"]
    b = u.call("POST", "/payments/create-order", json={"plan": "premium"}).json()["order_id"]
    assert a != b
    u.call("POST", "/payments/verify", json=verify_body(b))
    u.call("POST", "/payments/verify", json=verify_body(a))
    assert site(u)["plan"] == "premium"
    assert "refund may be due" in caplog.text


def test_lost_payment_is_found_before_asking_for_more(orders):
    u = couple()
    a = u.call("POST", "/payments/create-order", json={"plan": "classic"}).json()["order_id"]
    orders[a]["status"] = "paid"
    assert u.call("POST", "/payments/create-order", json={"plan": "premium"}).json() == {"already_paid": True}
    assert site(u)["plan"] == "classic"


def test_no_charge_for_a_plan_that_does_not_fit():
    u = couple()
    u.save("gallery", pictures(21))
    r = u.call("POST", "/payments/create-order", json={"plan": "classic"})
    assert r.status_code == 409 and "20 photos" in r.json()["detail"]
    assert u.call("POST", "/payments/create-order", json={"plan": "premium"}).status_code == 200
    late = couple(day(-60))
    assert late.call("POST", "/payments/create-order", json={"plan": "classic"}).status_code == 409


@pytest.mark.parametrize("plan", ["free", "gold", "", None])
def test_only_paid_plans_can_be_ordered(plan):
    assert User().call("POST", "/payments/create-order", json={"plan": plan}).status_code == 422


def test_extra_replies_wait_for_an_upgrade(emails):
    u, slug = free()
    for i in range(12):
        assert rsvp(slug, name=f"Guest {i}").status_code == 200  # guests never notice
    shown = u.call("GET", "/wedding/rsvps").json()
    assert [r["name"] for r in shown] == [f"Guest {i}" for i in range(9, -1, -1)]
    stats = u.call("GET", "/wedding/stats").json()
    assert stats["total_rsvps"] == 10 and stats["waiting_rsvps"] == 2 and stats["confirmed_guests"] == 20
    assert not [m for m in emails if "Guest 10" in m["html"] or "Guest 11" in m["html"]]
    buy(u, "classic")
    assert len(u.call("GET", "/wedding/rsvps").json()) == 12
    assert u.call("GET", "/wedding/stats").json()["waiting_rsvps"] == 0


def test_guest_list_download():
    u, slug = free()
    assert u.call("GET", "/wedding/guest-list.csv").status_code == 402
    assert requests.get(f"{API}/wedding/guest-list.csv").status_code == 401
    buy(u, "premium")
    rsvp(slug, name="=HYPERLINK(1)")
    rsvp(slug, name='Zoë "Z", Rao')
    r = u.call("GET", "/wedding/guest-list.csv")
    rows = list(csv.reader(io.StringIO(r.content.decode("utf-8-sig"))))
    assert r.headers["content-type"].startswith("text/csv")
    assert [row[0] for row in rows] == ["Name", "'=HYPERLINK(1)", 'Zoë "Z", Rao']


def test_site_goes_offline_and_an_upgrade_brings_it_back():
    u, slug = free()
    u.save("hero", {"bride_name": "Mira", "groom_name": "Dev", "wedding_date": day(-4)})
    assert view(slug).status_code == 410 and rsvp(slug).status_code == 410
    assert site(u)["is_live"] is False and site(u)["content"]["hero"]["bride_name"] == "Mira"
    u.save("events", [{"name": "Reception", "date": day(1)}])  # counted from the last function
    assert view(slug).status_code == 200
    u.save("events", [])
    assert view(slug).status_code == 410
    buy(u, "classic")
    assert view(slug).status_code == 200


@pytest.mark.parametrize("plan,days", [("free", 1), ("classic", 30), ("premium", 365)])
def test_online_time(plan, days):
    content = {"hero": {"wedding_date": "2027-02-14T18:00"}, "events": [{"date": "2027-02-16"}, {"date": "soon"}, {}]}
    end = plans.offline_at(content, plan)
    assert end == datetime(2027, 2, 16, 12, tzinfo=timezone.utc) + timedelta(days=days + 1)
    assert plans.offline_at({"hero": {"wedding_date": ""}, "events": []}, plan) is None
    assert plans.offline_at({"hero": {"wedding_date": "9999-12-31"}, "events": []}, plan) is None


def test_free_plan_can_be_closed(monkeypatch):
    monkeypatch.setattr(server, "FREE_PLAN_OPEN", False)
    u = couple()
    assert u.call("POST", "/wedding/publish", json={"plan": "free"}).status_code == 403
    assert [o["plan"] for o in site(u)["offers"]] == ["classic", "premium"]


def test_free_websites_are_off_unless_switched_on():
    import subprocess
    import sys
    from pathlib import Path
    for value, expected in ((None, "False"), ("", "False"), ("yes", "False"), ("true", "True")):
        env = {k: v for k, v in os.environ.items() if k != "FREE_PLAN_OPEN"} | ({} if value is None else {"FREE_PLAN_OPEN": value})
        out = subprocess.run([sys.executable, "-c", "import plans; print(plans.FREE_PLAN_OPEN)"], env=env, capture_output=True, text=True,
                             cwd=Path(__file__).resolve().parents[1])
        assert out.stdout.strip() == expected, out.stderr


def test_launch_prices_really_end(monkeypatch):
    """The crossed-out price on the site has to become the real one."""
    monkeypatch.setattr(plans, "LAUNCH_LAST_DAY", "2027-03-31")
    last_minute = datetime(2027, 3, 31, 18, 29, tzinfo=timezone.utc)  # 23:59 in India
    assert [plans.price_now(p, last_minute) for p in plans.PLANS] == [0, 799, 1499]
    assert [plans.price_now(p, last_minute + timedelta(minutes=1)) for p in plans.PLANS] == [0, 1099, 2099]


def test_prices_stay_until_a_day_is_chosen(monkeypatch):
    monkeypatch.setattr(plans, "LAUNCH_LAST_DAY", "")
    assert [plans.price_now(p, datetime(2040, 1, 1, tzinfo=timezone.utc)) for p in plans.PLANS] == [0, 799, 1499]


def test_new_price_is_charged_after_the_offer(monkeypatch):
    monkeypatch.setattr(plans, "LAUNCH_LAST_DAY", day(-3))
    assert server.amount_due({}, "classic") == 1099
    assert server.amount_due({"paid_total": 799}, "premium") == 1300  # an upgrade is still only the difference


def test_site_shows_the_prices_that_are_charged():
    root = Path(__file__).resolve().parents[2]
    page = (root / "frontend/src/lib/plans.js").read_text()
    shown = {k: (int(a), int(b)) for k, a, b in re.findall(r"(classic|premium): \{ launch: (\d+), regular: (\d+) \}", page)}
    assert shown == {k: (plans.PLANS[k]["price"], plans.PLANS[k]["regular"]) for k in ("classic", "premium")}
    assert f'LAUNCH_LAST_DAY = "{plans.LAUNCH_LAST_DAY}"' in page
