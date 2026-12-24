"""HTTP-level protections: rate limits, body limits, CSRF checks, headers."""
import logging
import os
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from urllib.parse import urlsplit

from fastapi import HTTPException, Request
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse

logger = logging.getLogger("ForeverBegins")

KB = 1024
MB = 1024 * KB
MAX_UPLOAD_BYTES = 25 * MB
MAX_JSON_BYTES = 512 * KB

# How many reverse proxies sit in front of the app. 0 = X-Forwarded-For is
# ignored, because a client can put anything in it.
TRUSTED_PROXY_HOPS = int(os.environ.get("TRUSTED_PROXY_HOPS", "0"))


@lru_cache(maxsize=1)  # once per process is enough
def _warn_proxy_ignored() -> None:
    logger.warning("Behind a proxy but TRUSTED_PROXY_HOPS is 0: all visitors share one rate limit. See docs/DEPLOYMENT.md")


def client_ip(request: Request) -> str:
    if TRUSTED_PROXY_HOPS > 0:
        # Entries are appended by each proxy, so only the right-hand ones are trustworthy.
        chain = [p.strip() for p in ",".join(request.headers.getlist("x-forwarded-for")).split(",") if p.strip()]
        if len(chain) >= TRUSTED_PROXY_HOPS:
            return chain[-TRUSTED_PROXY_HOPS]
    elif "x-forwarded-for" in request.headers:
        _warn_proxy_ignored()
    return request.client.host if request.client else "unknown"


class RateLimiter:
    """Fixed-window counters in MongoDB, so limits hold across workers and restarts."""

    def __init__(self, collection):
        self.collection = collection

    async def allow(self, key: str, limit: int, window_seconds: int) -> bool:
        now = datetime.now(timezone.utc)
        bucket = int(now.timestamp()) // window_seconds
        for _ in range(3):
            try:
                doc = await self.collection.find_one_and_update(
                    {"_id": f"{key}:{window_seconds}:{bucket}"},
                    {"$inc": {"count": 1},
                     "$setOnInsert": {"expires_at": now + timedelta(seconds=window_seconds * 2)}},
                    upsert=True,
                    return_document=ReturnDocument.AFTER,
                )
                return doc["count"] <= limit
            except DuplicateKeyError:  # two requests created the window at once
                continue
        return False

    async def check(self, key: str, limit: int, window_seconds: int) -> None:
        if not await self.allow(key, limit, window_seconds):
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a while and try again.",
                headers={"Retry-After": str(window_seconds)},
            )


class _BodyTooLarge(Exception):
    pass


class BodyLimitMiddleware:
    """Reject oversized bodies early, including chunked ones with no Content-Length."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        # Multipart framing needs a little room on top of the file itself.
        limit = MAX_UPLOAD_BYTES + 64 * KB if scope["path"] == "/api/upload" else MAX_JSON_BYTES
        too_large = JSONResponse({"detail": "Request is too large"}, status_code=413)
        length = Headers(scope=scope).get("content-length", "0")
        if not length.isdigit() or int(length) > limit:
            return await too_large(scope, receive, send)

        received = 0
        started = False

        async def limited_receive():
            nonlocal received
            message = await receive()
            received += len(message.get("body", b""))
            if received > limit:
                raise _BodyTooLarge
            return message

        async def tracked_send(message):
            nonlocal started
            started = True
            await send(message)

        try:
            await self.app(scope, limited_receive, tracked_send)
        except _BodyTooLarge:
            if started:
                raise
            await too_large(scope, receive, send)


def _origin(url: str) -> str:
    parts = urlsplit(url)
    return f"{parts.scheme}://{parts.netloc}".lower()


class CsrfMiddleware:
    """Block state-changing API calls that a browser sends from another website."""

    SAFE = {"GET", "HEAD", "OPTIONS"}

    def __init__(self, app, allowed_origins):
        self.app = app
        self.allowed = {_origin(o) for o in allowed_origins if o}

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http" and scope["method"] not in self.SAFE:
            headers = Headers(scope=scope)
            origin = headers.get("origin")
            if origin and headers.get("sec-fetch-site") != "same-origin":
                same_host = urlsplit(origin).netloc.lower() == headers.get("host", "").lower()
                if not same_host and _origin(origin) not in self.allowed:
                    return await JSONResponse(
                        {"detail": "Request blocked: unknown origin"}, status_code=403
                    )(scope, receive, send)
        await self.app(scope, receive, send)


PAGE_CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self' https://checkout.razorpay.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' https: data: blob:",
    "media-src 'self' https: blob:",
    "connect-src 'self' https://*.razorpay.com",
    "frame-src https://*.razorpay.com https://www.google.com https://maps.google.com",
    "form-action 'self' https://*.razorpay.com",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
])


class SecurityHeadersMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        path = scope["path"]

        async def send_with_headers(message):
            if message["type"] == "http.response.start":
                h = MutableHeaders(scope=message)
                h.setdefault("X-Content-Type-Options", "nosniff")
                h.setdefault("X-Frame-Options", "DENY")
                h.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
                h.setdefault("Strict-Transport-Security", "max-age=31536000")
                h.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
                if path.startswith("/api"):
                    h.setdefault("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; sandbox")
                    h.setdefault("Cache-Control", "no-store")
                else:
                    h.setdefault("Content-Security-Policy", PAGE_CSP)
                if path.startswith("/w/"):
                    # Invitations carry home addresses and phone numbers.
                    h.setdefault("X-Robots-Tag", "noindex, nofollow")
            await send(message)

        await self.app(scope, receive, send_with_headers)
