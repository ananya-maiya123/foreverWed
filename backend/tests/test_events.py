"""Invitations for birthdays, housewarmings and the rest, as well as weddings."""
import re
from pathlib import Path

import pytest

from content import clean_section, default_content, normalize_content, switch_event
from events import ALL_THEMES, EVENTS, OCCASION_THEMES, title_of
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


# ---------- Questions only one kind of event asks ----------
def _questions():
    """The question keys each event has in the site's wording file."""
    import re
    from pathlib import Path
    text = (Path(__file__).resolve().parents[2] / "frontend/src/lib/events.js").read_text()
    found = {}
    for part in re.split(r'\n    key: "', text)[1:]:
        block = part[part.index("      details: ["):part.index("      storyLabels:")]
        found[part[:part.index('"')]] = re.findall(r'^        \["([^"]+)", "', block, re.M)
    return found


def test_every_event_has_its_own_questions_and_they_fit():
    from content import MAX_FIELDS
    from events import EVENTS
    asked = _questions()
    assert asked == {key: list(event["details"]) for key, event in EVENTS.items()}
    assert all(len(keys) >= 4 for keys in asked.values())
    assert len({tuple(keys) for keys in asked.values()}) == len(EVENTS)
    every = sorted({key for keys in asked.values() for key in keys})
    assert len(every) <= MAX_FIELDS  # someone who tries every event can still save
    assert clean_section("details", {key: "x" for key in every})


def test_details_are_saved_shown_and_kept_when_switching():
    from test_security import API, User
    import requests
    u = User()
    assert u.call("GET", "/wedding").json()["content"]["details"] == {}
    assert u.save("event_type", "birthday").status_code == 200
    assert u.save("details", {"drop_off": "4 PM", "surprise": "Shh", "due_date": "March"}).status_code == 200
    assert u.save("event_type", "party").json()["content"]["details"] == {"drop_off": "4 PM", "surprise": "Shh", "due_date": "March"}
    assert u.save("event_type", "birthday").status_code == 200
    assert u.save("details", {"drop_off": {"$gt": ""}}).status_code == 422
    assert u.save("details", {"drop_off": "x" * 6000}).status_code == 422
    u.save("hero", {"bride_name": "Zoya", "wedding_date": "2027-11-02T16:00"})
    slug = u.call("POST", "/wedding/publish", json={"plan": "free"}).json()["slug"]
    assert requests.get(f"{API}/public/wedding/{slug}").json()["content"]["details"] == {
        "drop_off": "4 PM", "surprise": "Shh"}  # the baby shower answer is not sent to guests


def test_occasion_designs_are_for_parties_and_match_the_website():
    party, wedding = User(), User()
    party.save("event_type", "party")
    for theme in OCCASION_THEMES:
        assert party.save("theme", theme).status_code == 200
        assert wedding.save("theme", theme).status_code == 422
    source = (Path(__file__).parents[2] / "frontend/src/lib/themes.js").read_text()
    assert set(re.findall(r'^    key: "(\w+)"', source, re.M)) == ALL_THEMES


def test_older_weddings_keep_their_look():
    assert default_content("wedding")["theme"] == "mandap"
    assert normalize_content({"hero": {"bride_name": "Asha"}})["theme"] == "romance"
    assert normalize_content({"theme": "romance"})["theme"] == "romance"
    old, _ = free()  # a free site with the earlier free design can still be edited
    assert old.save("theme", "romance").status_code == 200
