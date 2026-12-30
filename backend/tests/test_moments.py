"""Guests' wishes, the elders' section, the envelope and the thank-you page after the event."""
import csv
import io

import pytest

import plans
import server
from content import default_content, normalize_content
from test_plans import buy, couple, day, free, pictures, site, view
from test_security import last_email, rsvp


def test_wish_reaches_only_the_hosts(database, emails):
    u, slug = free()
    assert rsvp(slug, name="Priya", guests=4, message="  Be   happy!\r\n\r\n\r\n<b>Always</b> ").status_code == 200
    reply = u.call("GET", "/wedding/rsvps").json()[0]
    assert reply["message"] == "Be happy!\n<b>Always</b>"
    mail = last_email(emails)
    assert mail["subject"] == "Priya is coming, with 3 others!"
    assert "&lt;b&gt;Always" in mail["html"] and "<b>Always" not in mail["html"]
    assert "Be happy" not in view(slug).text and "Priya" not in view(slug).text


def test_reply_without_a_wish_still_works(database, emails):
    u, slug = free()
    assert rsvp(slug, name="Rahul", attending=False).status_code == 200
    assert u.call("GET", "/wedding/rsvps").json()[0]["message"] == ""
    assert last_email(emails)["subject"] == "Rahul can’t make it" and "“" not in last_email(emails)["html"]


def test_long_wish_is_refused(database):
    _, slug = free()
    assert rsvp(slug, message="x" * 301).status_code == 422 and rsvp(slug, message="x" * 300).status_code == 200


@pytest.mark.parametrize("guests, news", [(1, "A is coming!"), (2, "A is coming, with 1 other!"), (5, "A is coming, with 4 others!")])
def test_news(guests, news):
    assert server.rsvp_news({"name": "A", "attending": True, "guests": guests}) == news


def test_wish_is_safe_in_the_guest_list(database):
    u, slug = free()
    buy(u, "premium")
    rsvp(slug, message="=1+1")
    rows = list(csv.reader(io.StringIO(u.call("GET", "/wedding/guest-list.csv").content.decode("utf-8-sig"))))
    assert rows[0][-1] == "Wish" and rows[1][-1] == "'=1+1"


def test_elders_photos_count_towards_the_plan():
    u, slug = free()
    people = [{"name": f"P{i}", "blessing": "Be happy", **p} for i, p in enumerate(pictures(4))]
    assert u.call("PUT", "/wedding/content", json={"section": "elders", "data": people}).status_code == 402
    assert u.call("PUT", "/wedding/content", json={"section": "elders", "data": people[:3]}).status_code == 200
    assert u.call("PUT", "/wedding/content", json={"section": "gallery", "data": pictures(1)}).status_code == 402
    assert len(view(slug).json()["content"]["elders"]) == 3
    bad = [{"name": "P", "image": "javascript:alert(1)"}]
    assert u.call("PUT", "/wedding/content", json={"section": "elders", "data": bad}).status_code == 422


def test_thank_you_page_starts_when_the_event_is_over():
    u = couple()
    buy(u, "classic")
    slug = site(u)["slug"]
    assert view(slug).json()["is_over"] is False
    u.save("hero", {"bride_name": "Mira", "groom_name": "Dev", "wedding_date": f"{day(-3)}T18:00"})
    assert view(slug).json()["is_over"] is True and site(u)["is_over"] is True
    # A later function, such as a reception, keeps it an invitation.
    u.save("events", [{"name": "Reception", "date": day(3)}])
    assert view(slug).json()["is_over"] is False
    u.save("events", [])
    u.save("thanks", {"enabled": False, "message": ""})
    assert view(slug).json()["is_over"] is False


def test_never_over_on_the_day_or_without_a_date():
    content = default_content()
    assert plans.is_over(content) is False
    for offset, over in [(0, False), (1, False), (-3, True)]:
        content["hero"]["wedding_date"] = f"{day(offset)}T18:00"
        assert plans.is_over(content) is over


def test_older_invitations_get_the_new_parts():
    old = normalize_content({"hero": {"bride_name": "A", "groom_name": "B"}, "theme": "romance"})
    assert old["hero"]["envelope"] is True and old["elders"] == [] and old["thanks"]["enabled"] is True
    assert normalize_content({"hero": {"envelope": False}})["hero"]["envelope"] is False
