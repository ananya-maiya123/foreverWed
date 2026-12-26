"""Invitations for birthdays, housewarmings and the rest, as well as weddings."""
import pytest

from content import default_content, normalize_content, switch_event
from events import EVENTS, title_of
from test_plans import SOON, buy, couple, free, site, view
from test_security import User


def named(event_type, first="Meera", second="Arjun"):
    u = User()
    assert u.save("event_type", event_type).status_code == 200
    hero = site(u)["content"]["hero"]
    assert u.save("hero", {**hero, "bride_name": first, "groom_name": second, "wedding_date": f"{SOON}T18:00"}).status_code == 200
    return u


@pytest.mark.parametrize("event_type", EVENTS)
def test_each_event_publishes_free_with_its_own_theme(event_type):
    u = named(event_type)
    assert site(u)["content"]["theme"] == EVENTS[event_type]["theme"]
    _, slug = free(u)
    assert slug.startswith("meera-arjun-" if EVENTS[event_type]["both"] else "meera-")
    assert "arjun" in slug or not EVENTS[event_type]["both"]
    page = view(slug).json()["content"]
    assert page["event_type"] == event_type and page["theme"] == EVENTS[event_type]["theme"]


def test_older_invitations_are_weddings():
    for stored in ({}, {"hero": {"bride_name": "A"}}, {"event_type": "nonsense"}, {"event_type": ["birthday"]}):
        assert normalize_content(stored)["event_type"] == "wedding"
    assert site(User())["content"]["event_type"] == "wedding"


@pytest.mark.parametrize("bad", ["hacked", "", None, 5, ["birthday"], {"$gt": ""}])
def test_unknown_events_are_refused(bad):
    assert User().save("event_type", bad).status_code == 422


def test_switching_keeps_what_the_owner_wrote():
    before = default_content("wedding")
    before["hero"].update(bride_name="Asha", background_image_url="/api/files/" + "a" * 32)
    before["family"]["bride_description"] = "Daughter of Meera"
    after = {**before, **switch_event(before, "birthday")}
    assert after["hero"]["bride_name"] == "Asha" and after["hero"]["background_image_url"]
    assert after["hero"]["welcome_message"] == EVENTS["birthday"]["welcome"]
    assert after["family"]["bride_description"] == "Daughter of Meera" and after["family"]["bride_title"] == "Hosted by"


def test_a_sample_name_never_joins_a_real_one():
    birthday = default_content("birthday")
    birthday["hero"].update(bride_name="Zoya", number="6")
    couple_now = switch_event(birthday, "anniversary")["hero"]
    assert (couple_now["bride_name"], couple_now["groom_name"]) == ("Zoya", "") and "number" not in couple_now
    wedding = default_content("wedding")
    wedding["hero"]["bride_name"] = "Asha"
    assert switch_event(wedding, "engagement")["hero"]["groom_name"] == ""


def test_switching_there_and_back_restores_the_samples():
    start = default_content("wedding")
    there = {**start, **switch_event(start, "party")}
    assert there == default_content("party")
    assert {**there, **switch_event(there, "wedding")} == start


def test_event_cannot_change_once_published():
    u, _ = free()
    assert u.save("event_type", "birthday").status_code == 409
    assert u.save("event_type", "wedding").status_code == 200
    assert site(u)["content"]["event_type"] == "wedding"
    v = couple()
    buy(v, "classic")
    assert v.save("event_type", "party").status_code == 409


def test_themes_belong_to_their_event():
    u = named("birthday")
    assert u.save("theme", "clouds").status_code == 422
    assert u.save("theme", "emerald").status_code == 200
    r = u.call("POST", "/wedding/publish", json={"plan": "free"})
    assert r.status_code == 409 and "Party Balloons" in r.text
    buy(u, "classic")
    assert site(u)["is_live"]


def test_sample_names_never_reach_the_link():
    u = User()
    u.save("event_type", "housewarming")
    u.save("hero", {**site(u)["content"]["hero"], "wedding_date": SOON})
    assert free(u)[1].startswith("housewarming-")
    assert title_of({"event_type": "party", "hero": {"bride_name": None, "groom_name": "x"}}) == ""
