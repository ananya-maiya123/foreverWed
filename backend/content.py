"""Wedding page content: defaults, validation and clean-up."""
import re
from typing import Any, Iterable, Set
from urllib.parse import urlsplit

from events import ALL_THEMES, EVENTS

OBJECT_SECTIONS = {"hero", "details", "venue", "family", "gifts", "music", "notifications", "thanks"}
LIST_SECTIONS = {"elders", "story", "gallery", "events", "schedule", "dress_code", "accommodation"}

MAX_ITEMS = 200
MAX_FIELDS = 20
MAX_TEXT = 5000
MAX_URL = 2000

URL_FIELDS = {
    "background_image_url", "image", "url", "map_embed_url", "map_link",
    "upi_qr_url", "registry_link", "track_url",
}
_FIELD_NAME = re.compile(r"^[a-z][a-z0-9_]{0,39}$")
_FILE_URL = re.compile(r"^(?:https?://[^/\s]+)?/api/files/([0-9a-f]{32}|[0-9a-f]{24})$")
_IFRAME_SRC = re.compile(r"""<iframe[^>]*\ssrc=["']([^"']+)["']""", re.I)


class ContentError(ValueError):
    pass


def default_content(event_type: str = "wedding") -> dict:
    event = EVENTS[event_type]
    return {
        "event_type": event_type,
        "hero": {
            "bride_name": event["names"][0],
            "groom_name": event["names"][1],
            "wedding_date": "",
            "welcome_message": event["welcome"],
            "background_image_url": "",
            "background_type": "image",
            "envelope": True,  # guests open a sealed envelope first
        },
        "details": {},  # answers to the questions only this kind of event asks
        "elders": [],
        "story": [],
        "gallery": [],
        "events": [],
        "venue": {"name": "", "address": "", "map_embed_url": "", "map_link": ""},
        "family": {
            "bride_title": event["family"][0],
            "bride_description": "",
            "groom_title": event["family"][1],
            "groom_description": "",
        },
        "schedule": [],
        "dress_code": [],
        "accommodation": [],
        "gifts": {"message": event["gifts"], "upi_qr_url": "", "registry_link": ""},
        "music": {"track_url": "", "track_name": "", "enabled": False},
        "thanks": {"enabled": True, "message": ""},  # the page guests see once the event is over
        "notifications": {"email_enabled": True},
        "theme": event["theme"],
    }


def switch_event(content: dict, event_type: str) -> dict:
    """The sections to store when a draft becomes another kind of event.

    Sample wording is swapped for the new event's. Anything the owner wrote is kept.
    """
    old, new = default_content(content["event_type"]), default_content(event_type)
    changed = {"event_type": event_type, "theme": new["theme"]}
    for section in ("hero", "family", "gifts"):
        changed[section] = {
            k: new[section].get(k, v) if v == old[section].get(k) else v for k, v in content[section].items()
        }
    names = ("bride_name", "groom_name")
    if any(content["hero"].get(k) != old["hero"][k] for k in names):
        # Real names are in use, so a sample must not end up beside them.
        for k in names:
            changed["hero"][k] = "" if content["hero"].get(k) == old["hero"][k] else content["hero"].get(k)
    changed["hero"].pop("number", None)  # an age is not a number of years together
    return changed


def _clean_url(field: str, value: str) -> str:
    value = value.strip()
    if not value:
        return ""
    own_file = _FILE_URL.match(value)
    if own_file:  # store without a domain, so moving the site does not break photos
        return f"/api/files/{own_file.group(1)}"
    if field == "map_embed_url":
        pasted = _IFRAME_SRC.search(value)  # Google's "Embed a map" gives a whole <iframe>
        if pasted:
            value = pasted.group(1).replace("&amp;", "&")
    if "://" not in value and re.match(r"^[\w-]+(\.[\w-]+)+([/?#]|$)", value):
        value = "https://" + value
    if len(value) > MAX_URL:
        raise ContentError("That link is too long")
    try:
        parts = urlsplit(value)
        host = parts.hostname
    except ValueError:
        raise ContentError("That link is not valid")
    if parts.scheme not in ("http", "https") or not host or re.search(r"[\s<>\"'\\]", value):
        raise ContentError("Links must start with https://")
    if field == "map_embed_url" and not (
        parts.scheme == "https"
        and ((host == "www.google.com" and parts.path.startswith("/maps")) or host == "maps.google.com")
    ):
        raise ContentError("The map must be a Google Maps embed link")
    return value


def _clean_object(data: Any) -> dict:
    if not isinstance(data, dict):
        raise ContentError("Unexpected content format")
    if len(data) > MAX_FIELDS:
        raise ContentError("Too many fields")
    out = {}
    for key, value in data.items():
        if not _FIELD_NAME.match(key):
            raise ContentError("Unexpected field name")
        if value is None or isinstance(value, (bool, int, float)):
            out[key] = None if key in URL_FIELDS else value
        elif isinstance(value, str):
            if key in URL_FIELDS:
                out[key] = _clean_url(key, value)
            elif len(value) > MAX_TEXT:
                raise ContentError(f"Text is too long (maximum {MAX_TEXT} characters)")
            else:
                out[key] = value
        else:
            raise ContentError("Unexpected content format")
    return out


def clean_section(section: str, data: Any) -> Any:
    if section in OBJECT_SECTIONS:
        return _clean_object(data)
    if section in LIST_SECTIONS:
        if not isinstance(data, list):
            raise ContentError("Unexpected content format")
        if len(data) > MAX_ITEMS:
            raise ContentError(f"Too many items (maximum {MAX_ITEMS})")
        return [_clean_object(item) for item in data]
    if section == "theme":
        if data not in ALL_THEMES:
            raise ContentError("Unknown theme")
        return data
    if section == "event_type":
        if data not in EVENTS:
            raise ContentError("Unknown event")
        return data
    raise ContentError("Unknown section")


def normalize_content(stored: Any) -> dict:
    """Return complete, safe content for any stored document, including older ones."""
    stored = stored if isinstance(stored, dict) else {}
    event_type = stored.get("event_type")
    result = default_content(event_type if isinstance(event_type, str) and event_type in EVENTS else "wedding")
    for section, default in result.items():
        value = stored.get(section)
        if section == "hero" and value is None:
            value = stored.get("ForeverBegins")  # key written by an earlier version
        if value is None:
            continue
        result[section] = _salvage(section, value, default)
    if stored and "theme" not in stored and result["event_type"] == "wedding":
        result["theme"] = "romance"  # the look these had before designs could be chosen
    return result


def _salvage(section: str, value: Any, default: Any) -> Any:
    try:
        cleaned = clean_section(section, value)
    except (ContentError, TypeError):
        # Saved before validation existed: keep the good fields, drop the bad ones.
        if isinstance(value, dict) and isinstance(default, dict):
            cleaned = _salvage_fields(value)
        elif isinstance(value, list) and isinstance(default, list):
            cleaned = [_salvage_fields(v) for v in value[:MAX_ITEMS] if isinstance(v, dict)]
        else:
            return default
    return {**default, **cleaned} if isinstance(default, dict) else cleaned


def _salvage_fields(value: dict) -> dict:
    out = {}
    for k, v in list(value.items())[:MAX_FIELDS]:
        try:
            out.update(_clean_object({k: v}))
        except (ContentError, TypeError):
            continue
    return out


def file_ids(value: Any) -> Set[str]:
    """Uploaded files a piece of content points at."""
    children: Iterable[Any] = ()
    if isinstance(value, dict):
        children = value.values()
    elif isinstance(value, list):
        children = value
    elif isinstance(value, str):
        match = _FILE_URL.match(value)
        return {match.group(1)} if match else set()
    found: Set[str] = set()
    for child in children:
        found |= file_ids(child)
    return found
