"""What each plan costs and includes, and whether an invitation fits it."""
import os
from datetime import date, datetime, timedelta, timezone
from typing import Dict, Optional

from events import EVENTS, themes_for
from media import AV_TYPES, IMAGE_TYPES

MB = 1024 * 1024
# The launch offer. The site shows the regular price crossed out and says that prices will go up to it, so they
# have to: set the last day of the offer (India time) here and in frontend/src/lib/plans.js, as "YYYY-MM-DD", and
# "regular" is charged from the next day. While it is empty the owner has not chosen the day yet, and "price" is charged.
LAUNCH_LAST_DAY = ""
INDIA = timezone(timedelta(hours=5, minutes=30))
AUDIO_TYPES = {t for t in AV_TYPES if t.startswith("audio/")}

# Order matters: each plan includes everything in the one before it.
PLANS = {
    "free": {
        "name": "Free", "price": 0, "photos": 3, "rsvps": 10, "own_theme_only": True, "days_online": 1,
        "uploads": IMAGE_TYPES, "storage": 15 * MB, "music": False, "video": False, "guest_list": False,
    },
    "classic": {
        "name": "Classic", "price": int(os.environ.get("CLASSIC_PRICE_INR", "799")), "regular": 1099,
        "photos": 20, "rsvps": 150,
        "own_theme_only": False, "days_online": 30, "uploads": IMAGE_TYPES | AUDIO_TYPES, "storage": 100 * MB,
        "music": True, "video": False, "guest_list": False,
    },
    "premium": {
        "name": "Premium", "price": int(os.environ.get("WEDDING_PRICE_INR", "1499")), "regular": 2099,
        "photos": 100, "rsvps": None,
        "own_theme_only": False, "days_online": 365, "uploads": IMAGE_TYPES | AV_TYPES, "storage": 200 * MB,
        "music": True, "video": True, "guest_list": True,
    },
}
RANK = {name: n for n, name in enumerate(PLANS)}
# The free offer is now a card made in the browser, so new free websites are off unless switched on.
# Free sites that are already live keep working.
FREE_PLAN_OPEN = os.environ.get("FREE_PLAN_OPEN", "false").lower() == "true"


def price_now(plan: str, now: Optional[datetime] = None) -> int:
    """What a plan costs today, in rupees."""
    p = PLANS[plan]
    today = (now or datetime.now(timezone.utc)).astimezone(INDIA).date()
    over = bool(LAUNCH_LAST_DAY) and today > date.fromisoformat(LAUNCH_LAST_DAY)
    return p.get("regular", p["price"]) if over else p["price"]


def plan_of(w: dict) -> Optional[str]:
    """None while it is still a draft. Sites paid for before plans existed are Premium."""
    if w.get("is_paid"):
        return w["plan"] if w.get("plan") in ("classic", "premium") else "premium"
    return "free" if w.get("plan") == "free" else None


def paid_plan_of(w: dict) -> Optional[str]:
    return plan_of(w) if w.get("is_paid") else None


def last_event_day(content: dict) -> Optional[date]:
    days = []
    for value in [content["hero"].get("wedding_date"), *(e.get("date") for e in content["events"])]:
        try:
            days.append(date.fromisoformat(str(value or "")[:10]))
        except ValueError:
            continue
    return max(days, default=None)


def offline_at(content: dict, plan: Optional[str]) -> Optional[datetime]:
    """When the site stops being public. Without any date there is nothing to count from."""
    last = last_event_day(content)
    if not plan or not last or last.year > 9000:
        return None
    # Noon UTC the morning after: by then the last allowed day is over everywhere on earth.
    return datetime(last.year, last.month, last.day, 12, tzinfo=timezone.utc) + timedelta(days=PLANS[plan]["days_online"] + 1)


def has_ended(content: dict, plan: Optional[str]) -> bool:
    end = offline_at(content, plan)
    return bool(end and datetime.now(timezone.utc) >= end)


def is_over(content: dict) -> bool:
    """The last day of the event has passed everywhere on earth, so there is nothing left to reply to."""
    last = last_event_day(content)
    if not last or last.year > 9000:
        return False
    return datetime.now(timezone.utc) >= datetime(last.year, last.month, last.day, 12, tzinfo=timezone.utc) + timedelta(days=1)


def count_photos(content: dict) -> int:
    """Gallery, story and elders' photos. The background and the UPI code do not count."""
    return sum(1 for item in [*content["gallery"], *content["story"], *content["elders"]] if item.get("image") or item.get("url"))


def excess(content: dict, plan: str) -> Dict[str, int]:
    """How far the content goes beyond the plan. Empty means that it fits."""
    p, event = PLANS[plan], EVENTS[content["event_type"]]
    own = {event["theme"]} | ({"romance"} if content["event_type"] == "wedding" else set())  # romance was the free one before
    themes = own if p["own_theme_only"] else themes_for(content["event_type"])
    over = {
        "photos": max(0, count_photos(content) - p["photos"]),
        "theme": int(content["theme"] not in themes),
        "music": int(not p["music"] and bool(content["music"].get("enabled") and content["music"].get("track_url"))),
        "video": int(not p["video"] and content["hero"].get("background_type") == "video"),
        "date": int(plan == "free" and last_event_day(content) is None),
    }
    return {kind: n for kind, n in over.items() if n}


def explain(kind: str, content: dict, plan: str) -> str:
    p = PLANS[plan]
    return {
        "photos": f"{p['name']} includes {p['photos']} photos. You have {count_photos(content)}.",
        "theme": f"{p['name']} includes the {EVENTS[content['event_type']]['theme_name']} design only. You can change it with the link above your invitation.",
        "music": f"{p['name']} does not include music.",
        "video": f"{p['name']} does not include a video background.",
        "date": "Add your event date first.",
        "ended": f"{p['name']} would already be offline, because your event date has passed.",
    }[kind]


def problems(content: dict, plan: str) -> list:
    """Reasons this invitation cannot be published on this plan as it stands."""
    found = [explain(kind, content, plan) for kind in excess(content, plan)]
    return found + ([explain("ended", content, plan)] if has_ended(content, plan) else [])


def new_problem(before: dict, after: dict, plan: str) -> Optional[str]:
    """Only a change that goes further over the limits is refused, so nobody gets stuck."""
    old = excess(before, plan)
    for kind, n in excess(after, plan).items():
        if n > old.get(kind, 0):
            return explain(kind, after, plan)
    return None
