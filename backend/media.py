"""Upload checks: decide the type from the bytes, never from what the client says."""
import io
from typing import Optional, Tuple

from PIL import Image, ImageOps

MAX_IMAGE_SIDE = 2560
MAX_IMAGE_PIXELS = 60_000_000

IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
AV_TYPES = {"video/mp4", "video/webm", "video/quicktime", "audio/mpeg", "audio/mp4", "audio/ogg", "audio/wav"}
SERVABLE_TYPES = IMAGE_TYPES | AV_TYPES


class MediaError(ValueError):
    pass


def sniff(data: bytes) -> Optional[str]:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data[:4] == b"RIFF" and data[8:12] == b"WAVE":
        return "audio/wav"
    if data[4:8] == b"ftyp":
        brand = data[8:12]
        if brand in (b"M4A ", b"M4B "):
            return "audio/mp4"
        if brand == b"qt  ":
            return "video/quicktime"
        if brand[:3] in (b"iso", b"mp4", b"avc", b"M4V", b"MSN") or brand[:2] == b"3g":
            return "video/mp4"
        return None
    if data.startswith(b"\x1a\x45\xdf\xa3"):
        return "video/webm"
    if data.startswith(b"OggS"):
        return "audio/ogg"
    if data.startswith(b"ID3") or (len(data) > 1 and data[0] == 0xFF and data[1] & 0xE6 == 0xE2):
        return "audio/mpeg"
    return None


def _clean_image(data: bytes, content_type: str) -> bytes:
    """Re-encode so GPS/camera metadata and anything hidden in the file is dropped."""
    fmt = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP", "image/gif": "GIF"}[content_type]
    try:
        with Image.open(io.BytesIO(data), formats=[fmt]) as img:
            if img.width * img.height > MAX_IMAGE_PIXELS:
                raise MediaError("Image dimensions are too large")
            if fmt == "GIF":
                img.verify()  # GIFs carry no EXIF; keep the animation as it is
                return data
            if fmt == "JPEG":
                img.draft(img.mode, (MAX_IMAGE_SIDE, MAX_IMAGE_SIDE))  # decode at reduced size
            out = ImageOps.exif_transpose(img)
            out.thumbnail((MAX_IMAGE_SIDE, MAX_IMAGE_SIDE))
            if fmt == "JPEG" and out.mode not in ("RGB", "L"):
                out = out.convert("RGB")
            # Start from pixels only: no EXIF, XMP, comments or text chunks survive.
            clean = Image.new(out.mode, out.size)
            if out.mode == "P":
                clean = out.convert("RGBA")
                clean.info = {}
            else:
                clean.paste(out)
            buf = io.BytesIO()
            options = {"JPEG": {"quality": 88, "optimize": True}, "PNG": {}, "WEBP": {"quality": 88}}[fmt]
            icc = img.info.get("icc_profile")
            if icc and clean.mode == img.mode:
                options["icc_profile"] = icc
            clean.save(buf, fmt, **options)
            return buf.getvalue()
    except MediaError:
        raise
    except Exception as exc:  # Pillow raises many types on malformed input
        raise MediaError("That image could not be read") from exc


def prepare_upload(data: bytes) -> Tuple[bytes, str]:
    content_type = sniff(data)
    if content_type is None:
        raise MediaError("Unsupported file. Use JPG, PNG, WebP or GIF photos, MP4/WebM/MOV video, or MP3/M4A/OGG/WAV audio.")
    if content_type in IMAGE_TYPES:
        return _clean_image(data, content_type), content_type
    return data, content_type
