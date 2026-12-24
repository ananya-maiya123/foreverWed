"""Wedding page content: defaults, validation and clean-up."""
import re
from typing import Any, Iterable, Set
from urllib.parse import urlsplit

OBJECT_SECTIONS = {"hero", "venue", "family", "gifts", "music", "notifications"}
LIST_SECTIONS = {"story", "gallery", "events", "schedule", "dress_code", "accommodation"}
THEMES = {"romance", "emerald", "midnight", "coastal", "blush"}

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


def default_content() -> dict:
    return {
        "hero": {
            "bride_name": "Aanya",
            "groom_name": "Vihaan",
            "wedding_date": "",
            "welcome_message": "Together with our families, we joyfully invite you to celebrate our wedding.",
            "background_image_url": "https://images.unsplash.com/photo-1764499892443-90404cde4cdc?crop=entropy&cs=srgb&fm=jpg&q=85&w=1600",
            "background_type": "image",
        },
        "story": [],
        "gallery": [],
        "events": [],
        "venue": {"name": "", "address": "", "map_embed_url": "", "map_link": ""},
        "family": {
            "bride_title": "Bride's Family",
            "bride_description": "",
            "groom_title": "Groom's Family",
            "groom_description": "",
        },
        "schedule": [],
        "dress_code": [],
        "accommodation": [],
        "gifts": {"message": "Your presence is the greatest gift of all. If you wish to bless us further, options are below.", "upi_qr_url": "", "registry_link": ""},
        "music": {"track_url": "", "track_name": "", "enabled": False},
        "notifications": {"email_enabled": True},
        "theme": "romance",
    }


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
        if data not in THEMES:
            raise ContentError("Unknown theme")
        return data
    raise ContentError("Unknown section")


def normalize_content(stored: Any) -> dict:
    """Return complete, safe content for any stored document, including older ones."""
    stored = stored if isinstance(stored, dict) else {}
    result = default_content()
    for section, default in result.items():
        value = stored.get(section)
        if section == "hero" and value is None:
            value = stored.get("ForeverBegins")  # key written by an earlier version
        if value is None:
            continue
        result[section] = _salvage(section, value, default)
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
