"""The kinds of event an invitation can be for.

The page keeps its original field names: `bride_name` is the first name on the invitation,
`groom_name` the second (blank where one name is enough) and `wedding_date` the event date.
`names` are samples, `both` says whether a second name is needed, and `theme` is the design
made for the event, which the Free plan includes. frontend/src/lib/events.js holds the wording.
"""

GIFTS = "Your presence is the greatest gift of all."

EVENTS = {
    "wedding": {
        "names": ("Aanya", "Vihaan"), "both": True, "theme": "romance", "theme_name": "Romance Rose",
        "welcome": "Together with our families, we joyfully invite you to celebrate our wedding.",
        "gifts": "Your presence is the greatest gift of all. If you wish to bless us further, options are below.",
        "family": ("Bride's Family", "Groom's Family"),
    },
    "engagement": {
        "names": ("Isha", "Karan"), "both": True, "theme": "promise", "theme_name": "Evergreen Promise",
        "welcome": "We said yes! Join us as we exchange rings and begin our journey together.",
        "gifts": GIFTS, "family": ("Her Family", "His Family"),
    },
    "birthday": {
        "names": ("Aarav", ""), "both": False, "theme": "balloons", "theme_name": "Party Balloons",
        "welcome": "Come for the cake, stay for the fun. We can't wait to celebrate with you!",
        "gifts": GIFTS, "family": ("Hosted by", ""),
    },
    "babyshower": {
        "names": ("Nitya", ""), "both": False, "theme": "clouds", "theme_name": "Little Clouds",
        "welcome": "A little one is on the way! Join us for an afternoon of blessings, games and good food.",
        "gifts": GIFTS, "family": ("Hosted by", ""),
    },
    "naming": {
        "names": ("Baby Anvi", ""), "both": False, "theme": "cradle", "theme_name": "Golden Cradle",
        "welcome": "Please join us and bless our little one as we share the chosen name.",
        "gifts": GIFTS, "family": ("Proud Parents", ""),
    },
    "housewarming": {
        "names": ("The Rao Family", ""), "both": False, "theme": "doorway", "theme_name": "Festive Doorway",
        "welcome": "Our new home will feel complete with you in it. Please join us for the pooja and lunch.",
        "gifts": GIFTS, "family": ("Your Hosts", ""),
    },
    "anniversary": {
        "names": ("Sunita", "Ramesh"), "both": True, "theme": "champagne", "theme_name": "Champagne Evening",
        "welcome": "Thank you for being part of our story. Join us for an evening of love and laughter.",
        "gifts": GIFTS, "family": ("Hosted by", ""),
    },
    "party": {
        "names": ("Diwali Night", ""), "both": False, "theme": "festive", "theme_name": "Festival of Lights",
        "welcome": "Good food, good music and our favourite people. Come and celebrate with us!",
        "gifts": GIFTS, "family": ("Your Hosts", ""),
    },
}
SHARED_THEMES = {"romance", "emerald", "midnight", "coastal", "blush"}
ALL_THEMES = SHARED_THEMES | {e["theme"] for e in EVENTS.values()}


def themes_for(event_type: str) -> set:
    return SHARED_THEMES | {EVENTS[event_type]["theme"]}


def title_of(content: dict) -> str:
    """The names on the invitation, such as "Asha & Ravi" or "Aarav"."""
    names = [str(content["hero"].get(k) or "").strip() for k in ("bride_name", "groom_name")]
    if not EVENTS[content["event_type"]]["both"]:
        names = names[:1]
    return " & ".join(n for n in names if n)
