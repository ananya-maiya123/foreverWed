from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import csv
import io
import os
import uuid
import hmac
import html
import json
import hashlib
import logging
import secrets
import re
from contextlib import asynccontextmanager
from datetime import datetime, timezone, timedelta
from typing import Annotated, Any, Literal, Optional

import asyncio
import jwt
import bcrypt
import razorpay
import resend
from fastapi import APIRouter, BackgroundTasks, Depends, FastAPI, File, HTTPException, Query, Request, Response, UploadFile
from fastapi.responses import FileResponse, RedirectResponse, StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.staticfiles import StaticFiles
from gridfs import AsyncGridFSBucket
from bson import ObjectId
from pydantic import BaseModel, Field, EmailStr, field_validator
from pymongo import AsyncMongoClient, ReturnDocument
from pymongo.errors import DuplicateKeyError, OperationFailure
from botocore.exceptions import BotoCoreError, ClientError

from content import (
    ContentError, clean_section, default_content, file_ids, normalize_content, switch_event,
)
from events import EVENTS, themes_for, title_of
from media import MediaError, SERVABLE_TYPES, prepare_upload
from security import (
    BodyLimitMiddleware, CsrfMiddleware, MAX_UPLOAD_BYTES, RateLimiter,
    SecurityHeadersMiddleware, client_ip,
)
from plans import (
    FREE_PLAN_OPEN, PLANS, RANK, has_ended, is_over, new_problem, offline_at, paid_plan_of, plan_of, price_now, problems,
)
from storage import store_from_env
import writer

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("ForeverBegins")

client = AsyncMongoClient(os.environ['MONGO_URL'], serverSelectionTimeoutMS=10_000, maxPoolSize=50)
db = client[os.environ['DB_NAME']]
fs_bucket = AsyncGridFSBucket(db)
photo_store = store_from_env()  # None: files are kept in the database instead
STORE_ERRORS = (BotoCoreError, ClientError)
limiter = RateLimiter(db.rate_limits)

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"
SESSION_DAYS = 7
if len(JWT_SECRET) < 32:
    raise RuntimeError("JWT_SECRET must be at least 32 characters. Generate one with: openssl rand -hex 32")

WEDDING_PRICE_INR = PLANS["premium"]["price"]
RAZORPAY_KEY_ID = os.environ['RAZORPAY_KEY_ID']
RAZORPAY_KEY_SECRET = os.environ['RAZORPAY_KEY_SECRET']
RAZORPAY_WEBHOOK_SECRET = os.environ.get('RAZORPAY_WEBHOOK_SECRET', '')
if not RAZORPAY_KEY_SECRET:
    # An empty key would let anyone forge a payment signature.
    raise RuntimeError("RAZORPAY_KEY_SECRET must not be empty")
razor_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

resend.api_key = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')

# Public address of the site, e.g. https://example.com. Used in emailed links.
PUBLIC_APP_URL = os.environ.get('PUBLIC_APP_URL', '').rstrip('/')
# Only needed when the frontend is on a different address from the API. "*" is
# ignored on purpose: with login cookies it would let any website act as the user.
CORS_ORIGINS = [o.strip().rstrip('/') for o in os.environ.get('CORS_ORIGINS', '').split(',') if o.strip() not in ('', '*')]
COOKIE_SECURE = os.environ.get('COOKIE_SECURE', 'true').lower() != 'false'

# Drafts and Free sites may add photos. The shared limit stops accounts that never
# paid from filling the storage, which would block paying customers too.
DRAFT_QUOTA_BYTES = 15 * 1024 * 1024
ALL_DRAFTS_QUOTA_BYTES = (3 * 1024 if photo_store else 120) * 1024 * 1024
# R2 is free up to 10 GB. Stopping below that means it never sends a bill.
STORE_LIMIT_BYTES = int(float(os.environ.get('STORAGE_LIMIT_GB', '9')) * 1000 ** 3)
LINK_SECONDS, DRAFT_LINK_SECONDS = 6 * 3600, 600
MAX_RSVPS_PER_WEDDING = 5000
MAX_INVITATIONS = 20  # per account
MAX_UNPAID_INVITATIONS = 3  # only while free websites are open, so one account cannot fill the site
HOUR = 3600


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def rsvp_news(rsvp: dict) -> str:
    """The reply as you would tell it to the family."""
    if not rsvp.get("attending"):
        return f"{rsvp.get('name')} can’t make it"
    others = (rsvp.get("guests") or 1) - 1
    return f"{rsvp.get('name')} is coming" + (f", with {others} {'other' if others == 1 else 'others'}!" if others > 0 else "!")


def _send_rsvp_email(to_email: str, couple: str, rsvp: dict):
    attending = "Joyfully Accepts" if rsvp.get("attending") else "Regretfully Declines"
    news = rsvp_news(rsvp)
    esc = lambda value: html.escape(str(value))
    wish = "" if not rsvp.get("message") else (
        '<p style="margin:0 0 16px;padding:14px 18px;background:#F8F1E6;border-radius:12px;font-size:17px;white-space:pre-line">'
        f"“{esc(rsvp['message'])}”</p>")
    body = f"""
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#FAF9F6;border:1px solid #E5E0D8;border-radius:16px;overflow:hidden">
      <div style="background:#5A0A1E;color:#fff;padding:24px 28px">
        <div style="font-size:13px;letter-spacing:3px;text-transform:uppercase;opacity:.85">{esc(couple)}</div>
        <div style="font-size:26px;margin-top:6px">{esc(news)}</div>
      </div>
      <div style="padding:24px 28px;color:#2C2C2C">
        {wish}
        <table style="width:100%;border-collapse:collapse;font-size:15px">
          <tr><td style="padding:8px 0;color:#5C564F">Name</td><td style="padding:8px 0;text-align:right;font-weight:600">{esc(rsvp.get('name'))}</td></tr>
          <tr><td style="padding:8px 0;color:#5C564F">Phone</td><td style="padding:8px 0;text-align:right">{esc(rsvp.get('phone'))}</td></tr>
          <tr><td style="padding:8px 0;color:#5C564F">Response</td><td style="padding:8px 0;text-align:right;font-weight:600">{attending}</td></tr>
          <tr><td style="padding:8px 0;color:#5C564F">Guests</td><td style="padding:8px 0;text-align:right">{esc(rsvp.get('guests'))}</td></tr>
        </table>
      </div>
      <div style="padding:16px 28px;background:#F4EFEB;color:#5C564F;font-size:12px;text-align:center">Sent with love by ForeverWed</div>
    </div>
    """
    resend.Emails.send({
        "from": f"ForeverWed <{SENDER_EMAIL}>",
        "to": [to_email],
        "subject": news,
        "html": body,
    })


def send_rsvp_email_safe(to_email: str, couple: str, rsvp: dict):
    try:
        _send_rsvp_email(to_email, couple, rsvp)
    except Exception as e:
        logger.warning("RSVP email not sent for wedding %s: %s", rsvp.get("wedding_id"), type(e).__name__)


def send_reset_email_safe(to_email: str, link: str):
    try:
        resend.Emails.send({
            "from": f"ForeverWed <{SENDER_EMAIL}>",
            "to": [to_email],
            "subject": "Reset your ForeverWed password",
            "html": (
                "<p>Someone asked to reset the password for this ForeverWed account.</p>"
                f'<p><a href="{html.escape(link)}">Choose a new password</a></p>'
                "<p>The link works once and expires in 30 minutes. If this was not you, ignore this email.</p>"
            ),
        })
    except Exception as e:
        logger.error("Password reset email not sent: %s", type(e).__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    await prepare_database()
    mover = asyncio.create_task(tidy_photo_store()) if photo_store else None
    yield
    if mover:
        mover.cancel()
    await client.close()


app = FastAPI(title="ForeverBegins API", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)
api_router = APIRouter(prefix="/api")

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
MAX_PASSWORD_BYTES = 72  # bcrypt ignores anything after this


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8")[:MAX_PASSWORD_BYTES], bcrypt.gensalt()).decode("utf-8")


# Checked when the account does not exist, so both cases take the same time.
_DUMMY_HASH = hash_password(secrets.token_hex(16))


def verify_password(plain: str, hashed: Optional[str]) -> bool:
    try:
        ok = bcrypt.checkpw(plain.encode("utf-8")[:MAX_PASSWORD_BYTES], (hashed or _DUMMY_HASH).encode("utf-8"))
        return ok and bool(hashed)
    except ValueError:
        return False


def create_access_token(user: dict) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user["user_id"],
        "iat": now,
        "exp": now + timedelta(days=SESSION_DAYS),
        "jti": secrets.token_hex(16),
        # Raised when the password changes, which ends every older session.
        "ver": user.get("token_version", 0),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM], options={"require": ["exp", "sub", "jti"]})
    except jwt.InvalidTokenError:
        return None
    return payload if payload.get("type") == "access" else None


def set_auth_cookie(response: Response, token: str):
    response.set_cookie(
        key="access_token", value=token, httponly=True, secure=COOKIE_SECURE, samesite="lax",
        max_age=SESSION_DAYS * 24 * 3600, path="/",
    )


def slugify(text: str) -> str:
    base = re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')
    return base or "wedding"


def get_token_from_request(request: Request) -> Optional[str]:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:]
    return request.cookies.get("access_token")


async def resolve_user(token: str) -> Optional[dict]:
    payload = decode_access_token(token)
    if not payload:
        return None
    user, revoked = await asyncio.gather(
        db.users.find_one({"user_id": payload["sub"]}, {"_id": 0, "password_hash": 0}),
        db.revoked_tokens.find_one({"_id": payload["jti"]}),
    )
    if not user or revoked or payload.get("ver", 0) != user.get("token_version", 0):
        return None
    return user


async def get_current_user(request: Request) -> dict:
    token = get_token_from_request(request)
    user = await resolve_user(token) if token else None
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user


def public_user(user: dict) -> dict:
    return {
        "user_id": user["user_id"],
        "email": user.get("email"),
        "name": user.get("name"),
        "picture": user.get("picture"),
        "auth_provider": user.get("auth_provider"),
    }


def serialize_wedding(w: dict, include_private: bool = False) -> dict:
    data = {
        "id": w["id"],
        "slug": w.get("slug"),
        "is_paid": w.get("is_paid", False),
        "is_published": w.get("is_published", False),
        "content": normalize_content(w.get("content")),
        "created_at": w.get("created_at"),
        "updated_at": w.get("updated_at"),
    }
    if include_private:
        plan = plan_of(w)
        end = offline_at(data["content"], plan)
        data["plan"] = plan
        data["offline_at"] = end.isoformat() if end else None
        data["is_over"] = is_over(data["content"])
        data["is_live"] = bool(data["is_published"] and plan and not has_ended(data["content"], plan))
        data["offers"] = plan_offers(w, data["content"])
        data["owner_id"] = w.get("owner_id")
        data["visitor_count"] = w.get("visitor_count", 0)
        data["payment"] = w.get("payment", {})
        if writer.is_on():
            data["writer"] = {"open": plan == "premium", "left": max(0, writer.DRAFTS_PER_INVITATION - (w.get("ai_drafts") or 0))}
    return data


def amount_due(w: dict, plan: str) -> int:
    """Rupees still to pay for a plan. An upgrade costs only the difference."""
    return max(1, price_now(plan) - (w.get("paid_total") or 0))


def plan_offers(w: dict, content: dict) -> list:
    """Plans this owner can choose now, and anything that must change first."""
    current = plan_of(w)
    offers = []
    for key, p in PLANS.items():
        if (current and RANK[key] <= RANK[current]) or (key == "free" and not FREE_PLAN_OPEN):
            continue
        offers.append({
            "plan": key, "name": p["name"], "price": price_now(key),
            "due": 0 if key == "free" else amount_due(w, key), "problems": problems(content, key),
        })
    return offers


async def find_owner_wedding(user: dict, invitation: Optional[str] = None) -> Optional[dict]:
    """The invitation asked for, if it is this user's. Without an id, the one most in use."""
    match = {"owner_id": user["user_id"], **({"id": invitation} if invitation else {})}
    return await db.weddings.find_one(match, {"_id": 0}, sort=[("is_paid", -1), ("updated_at", -1)])


def new_wedding(owner_id: str, event_type: str = "wedding") -> dict:
    now = now_iso()
    return {
        "id": str(uuid.uuid4()),
        "owner_id": owner_id,
        "slug": None,
        "is_paid": False,
        "is_published": False,
        "visitor_count": 0,
        "payment": {},
        "content": default_content(event_type),
        "created_at": now,
        "updated_at": now,
    }


async def get_owner_wedding(user: dict, invitation: Optional[str] = None) -> dict:
    w = await find_owner_wedding(user, invitation)
    if w:
        return w
    if invitation:
        raise HTTPException(status_code=404, detail="Invitation not found")
    try:  # a new account starts with one; `first_for` is unique, so parallel requests share it
        return await db.weddings.find_one_and_update(
            {"first_for": user["user_id"]}, {"$setOnInsert": new_wedding(user["user_id"])},
            upsert=True, projection={"_id": 0}, return_document=ReturnDocument.AFTER,
        )
    except DuplicateKeyError:
        return await find_owner_wedding(user)


InvitationId = Annotated[Optional[str], Query(max_length=64)]


async def current_wedding(invitation: InvitationId = None, user: dict = Depends(get_current_user)) -> dict:
    return await get_owner_wedding(user, invitation)


def new_slug(w: dict) -> str:
    content = normalize_content(w.get("content"))
    title = title_of(content)
    # Never use the sample names.
    if title == title_of(default_content(content["event_type"])):
        base = content["event_type"]
    else:
        base = slugify(title.replace(" & ", "-"))[:60].strip("-")
    return f"{base}-{secrets.token_hex(5)}"


async def publish(w: dict) -> dict:
    await db.weddings.update_one({"id": w["id"], "slug": None}, {"$set": {"slug": new_slug(w)}})
    return await db.weddings.find_one_and_update(
        {"id": w["id"]}, {"$set": {"is_published": True, "updated_at": now_iso()}},
        projection={"_id": 0}, return_document=ReturnDocument.AFTER,
    )


# ===========================================================================
# AUTH ROUTES
# ===========================================================================
def check_new_password(value: str) -> str:
    if len(value.encode("utf-8")) > MAX_PASSWORD_BYTES:
        raise ValueError("Password is too long")
    return value


class RegisterBody(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)

    _password = field_validator("password")(check_new_password)


class LoginBody(BaseModel):
    email: EmailStr
    password: str = Field(max_length=1024)


@api_router.post("/auth/register")
async def register(body: RegisterBody, request: Request, response: Response):
    await limiter.check(f"register:{client_ip(request)}", 20, HOUR)
    email = body.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    doc = {
        "user_id": f"user_{uuid.uuid4().hex}",
        "email": email,
        "name": body.name.strip(),
        "password_hash": await asyncio.to_thread(hash_password, body.password),
        "auth_provider": "email",
        "email_verified": False,
        "token_version": 0,
        "picture": None,
        "created_at": now_iso(),
    }
    try:
        await db.users.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(status_code=400, detail="Email already registered")
    token = create_access_token(doc)
    set_auth_cookie(response, token)
    return {"user": public_user(doc), "token": token}


async def check_login_limits(request: Request, email: str):
    ip = client_ip(request)
    await limiter.check(f"login-ip:{ip}", 60, HOUR // 4)
    await limiter.check(f"login:{ip}:{email}", 10, HOUR // 4)
    await limiter.check(f"login-email:{email}", 100, HOUR)


@api_router.post("/auth/login")
async def login(body: LoginBody, request: Request, response: Response):
    email = body.email.lower().strip()
    await check_login_limits(request, email)
    user = await db.users.find_one({"email": email})
    password_hash = user.get("password_hash") if user else None
    if not await asyncio.to_thread(verify_password, body.password, password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user)
    set_auth_cookie(response, token)
    return {"user": public_user(user), "token": token}


class ForgotPasswordBody(BaseModel):
    email: EmailStr


@api_router.post("/auth/forgot-password")
async def forgot_password(body: ForgotPasswordBody, request: Request, background: BackgroundTasks):
    if not (resend.api_key and PUBLIC_APP_URL):
        raise HTTPException(status_code=503, detail="Password reset emails are not available yet")
    email = body.email.lower().strip()
    await limiter.check(f"forgot-ip:{client_ip(request)}", 20, HOUR)
    if await limiter.allow(f"forgot:{email}", 3, HOUR):
        user = await db.users.find_one({"email": email})
        if user:
            token = secrets.token_urlsafe(32)
            await db.password_resets.insert_one({
                "_id": hashlib.sha256(token.encode()).hexdigest(),
                "user_id": user["user_id"],
                "expires_at": datetime.now(timezone.utc) + timedelta(minutes=30),
            })
            # After "#" so the token never reaches server or proxy logs.
            background.add_task(send_reset_email_safe, email, f"{PUBLIC_APP_URL}/reset-password#token={token}")
    # Same answer either way, so this cannot be used to find out who has an account.
    return {"ok": True}


class ResetPasswordBody(BaseModel):
    token: str = Field(min_length=20, max_length=200)
    password: str = Field(min_length=8, max_length=72)

    _password = field_validator("password")(check_new_password)


@api_router.post("/auth/reset-password")
async def reset_password(body: ResetPasswordBody, request: Request):
    await limiter.check(f"reset:{client_ip(request)}", 20, HOUR)
    reset = await db.password_resets.find_one_and_delete({
        "_id": hashlib.sha256(body.token.encode()).hexdigest(),
        "expires_at": {"$gt": datetime.now(timezone.utc)},
    })
    if not reset:
        raise HTTPException(status_code=400, detail="This reset link has expired or was already used")
    password_hash = await asyncio.to_thread(hash_password, body.password)
    await db.users.update_one(
        {"user_id": reset["user_id"]},
        {"$set": {"password_hash": password_hash, "email_verified": True}, "$inc": {"token_version": 1}},
    )
    await db.password_resets.delete_many({"user_id": reset["user_id"]})
    return {"ok": True}


@api_router.get("/auth/me")
async def auth_me(user: dict = Depends(get_current_user)):
    return public_user(user)


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    payload = decode_access_token(get_token_from_request(request) or "")
    if payload:
        await db.revoked_tokens.update_one(
            {"_id": payload["jti"]},
            {"$set": {"expires_at": datetime.fromtimestamp(payload["exp"], timezone.utc)}},
            upsert=True,
        )
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


class DeleteAccountBody(BaseModel):
    confirm: str = Field(pattern="^DELETE$")
    password: Optional[str] = Field(default=None, max_length=1024)


@api_router.delete("/account")
async def delete_account(body: DeleteAccountBody, request: Request, response: Response, user: dict = Depends(get_current_user)):
    """Erase the account, its site, guest replies and uploads. Payment records stay for accounting."""
    stored = await db.users.find_one({"user_id": user["user_id"]})
    if stored and stored.get("password_hash"):
        await check_login_limits(request, user["email"])
        if not await asyncio.to_thread(verify_password, body.password or "", stored["password_hash"]):
            raise HTTPException(status_code=403, detail="Password is incorrect")
    async for w in db.weddings.find({"owner_id": user["user_id"]}, {"id": 1}):
        await db.rsvps.delete_many({"wedding_id": w["id"]})
    await db.weddings.delete_many({"owner_id": user["user_id"]})
    await delete_files([f["_id"] async for f in db["fs.files"].find({"metadata.owner_id": user["user_id"]}, {"_id": 1})])
    await db.password_resets.delete_many({"user_id": user["user_id"]})
    await db.users.delete_one({"user_id": user["user_id"]})
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


# ===========================================================================
# FILE UPLOAD (GridFS)
# ===========================================================================
_image_slots = asyncio.Semaphore(2)  # photo processing is memory-hungry


async def delete_files(ids) -> None:
    for file_id in ids:
        # Out of reach at once, even if the store cannot be contacted right now.
        stored = await db["fs.files"].find_one_and_update(
            {"_id": file_id, "metadata.store": "r2"}, {"$set": {"metadata": {"store": "r2", "deleted": True}}},
        )
        if stored and not await delete_from_store(file_id):
            continue  # tidy_photo_store tries again later
        await db["fs.files"].delete_one({"_id": file_id})
        await db["fs.chunks"].delete_many({"files_id": file_id})


async def delete_from_store(file_id) -> bool:
    try:
        if not photo_store:
            raise RuntimeError("photo storage is not configured")
        await asyncio.to_thread(photo_store.delete, str(file_id))
        return True
    except (RuntimeError, *STORE_ERRORS) as e:
        logger.error("Could not delete a stored file yet: %s", type(e).__name__)
        return False


async def tidy_photo_store(delay: float = 120) -> None:
    """Finish failed deletions, then move files from the database into the photo store."""
    await asyncio.sleep(delay)  # during a deploy the old version is still serving for a while
    try:
        await delete_files([f["_id"] async for f in db["fs.files"].find({"metadata.deleted": True}, {"_id": 1})])
        waiting = await db["fs.files"].find({"metadata.store": {"$exists": False}}, {"_id": 1}).to_list(None)
        moved = 0
        for f in waiting:
            moved += await move_to_store(f["_id"])
        if waiting:
            logger.info("Moved %d of %d files to photo storage", moved, len(waiting))
    except Exception as e:  # the site works without this; the next start tries again
        logger.error("Moving files to photo storage stopped: %s", type(e).__name__)


async def move_to_store(file_id) -> bool:
    info = await db["fs.files"].find_one({"_id": file_id})
    if not info or await storage_used({"metadata.store": "r2"}) + info["length"] > STORE_LIMIT_BYTES:
        return False
    chunks = await db["fs.chunks"].find({"files_id": file_id}).sort("n", 1).to_list(None)
    data = b"".join(c["data"] for c in chunks)
    if len(data) != info["length"]:
        logger.error("File %s is incomplete in the database; left as it is", file_id)
        return False
    content_type = (info.get("metadata") or {}).get("content_type")
    safe = content_type in SERVABLE_TYPES
    await asyncio.to_thread(photo_store.put, str(file_id), data, content_type if safe else "application/octet-stream", not safe)
    if await asyncio.to_thread(photo_store.size, str(file_id)) != len(data):
        logger.error("File %s did not copy correctly; kept in the database", file_id)
        return False
    done = await db["fs.files"].update_one({"_id": file_id}, {"$set": {"metadata.store": "r2"}})
    if not done.matched_count:  # its owner deleted it meanwhile
        await delete_from_store(file_id)
    await db["fs.chunks"].delete_many({"files_id": file_id})
    return bool(done.matched_count)


async def save_file(file_id: str, data: bytes, metadata: dict) -> None:
    if not photo_store:
        await fs_bucket.upload_from_stream_with_id(file_id, "upload", data, metadata=metadata)
        return
    if await storage_used({"metadata.store": "r2"}) + len(data) > STORE_LIMIT_BYTES:
        logger.error("Photo storage has reached STORAGE_LIMIT_GB")
        raise HTTPException(status_code=503, detail="Uploads are paused right now. Everything else still works. Please try again later.")
    # Recorded first, so that a crash cannot leave a file nobody knows about.
    await db["fs.files"].insert_one({
        "_id": file_id, "filename": "upload", "length": len(data), "uploadDate": datetime.now(timezone.utc),
        "metadata": {**metadata, "store": "r2"},
    })
    try:
        await asyncio.to_thread(photo_store.put, file_id, data, metadata["content_type"])
    except STORE_ERRORS as e:
        logger.error("Upload to photo storage failed: %s", type(e).__name__)
        await delete_files([file_id])
        raise HTTPException(status_code=503, detail="We could not save that file. Please try again in a minute.")


async def storage_used(match: dict) -> int:
    cursor = await db["fs.files"].aggregate([
        {"$match": match},
        {"$group": {"_id": None, "bytes": {"$sum": "$length"}}},
    ])
    rows = await cursor.to_list(1)
    return rows[0]["bytes"] if rows else 0


def files_of(w: dict) -> dict:
    """Uploads made for this invitation. Older ones carry no invitation until a second one is
    started (see create_invitation), and belong to the only one there is."""
    return {"metadata.owner_id": w["owner_id"], "metadata.wedding_id": {"$in": [w["id"], None]}}


async def files_in_use(owner_id: str, skip: Optional[str] = None) -> set:
    """Files that any of this owner's invitations show, so sharing a photo between two is safe."""
    found: set = set()
    async for w in db.weddings.find({"owner_id": owner_id, "id": {"$ne": skip}}, {"content": 1}):
        found |= file_ids(normalize_content(w.get("content")))
    return found


def file_keys(ids) -> list:
    return [f if len(f) == 32 else ObjectId(f) for f in ids]


async def delete_abandoned_uploads(w: dict) -> None:
    """Files uploaded over a day ago that were never saved into the site."""
    in_use = await files_in_use(w["owner_id"])
    cutoff = datetime.now(timezone.utc) - timedelta(days=1)
    old = db["fs.files"].find({**files_of(w), "uploadDate": {"$lt": cutoff}}, {"_id": 1})
    await delete_files([f["_id"] async for f in old if str(f["_id"]) not in in_use])


@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), w: dict = Depends(current_wedding), user: dict = Depends(get_current_user)):
    plan = plan_of(w)
    limits = PLANS[plan or "free"]  # while designing, uploads follow the Free limits
    await limiter.check(f"upload:{user['user_id']}", 200, HOUR)
    data = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File is too large (maximum 25 MB)")
    try:
        async with _image_slots:
            data, content_type = await asyncio.to_thread(prepare_upload, data)
    except MediaError as e:
        raise HTTPException(status_code=415, detail=str(e))
    if content_type not in limits["uploads"]:
        raise HTTPException(status_code=402, detail=(
            "You can add music with Classic, or music and video with Premium. Photos work now." if limits is PLANS["free"]
            else f"Videos are part of Premium. {limits['name']} includes photos and music."))
    mine = files_of(w)
    unpaid = not w.get("is_paid")
    quota = DRAFT_QUOTA_BYTES if unpaid else limits["storage"]
    if await storage_used(mine) + len(data) > quota:
        await delete_abandoned_uploads(w)
        if await storage_used(mine) + len(data) > quota:
            raise HTTPException(status_code=413, detail=(
                "Your photo space is full. Remove some photos, or choose a paid plan for more space." if unpaid
                else f"Your {limits['storage'] // (1024 * 1024)} MB of storage is full. Remove some files first."))
    if unpaid and await storage_used({"metadata.draft": {"$exists": True}}) + len(data) > ALL_DRAFTS_QUOTA_BYTES:
        logger.error("Photo storage for unpaid sites is full")
        raise HTTPException(status_code=503, detail="Photo uploads without a paid plan are paused right now. Everything else still works.")
    file_id = uuid.uuid4().hex  # random: ObjectIds can be guessed from one another
    await save_file(file_id, data, {
        "content_type": content_type, "owner_id": user["user_id"], "wedding_id": w["id"], **({"draft": plan is None} if unpaid else {}),
    })
    if unpaid:  # the plan may have changed while this was uploading
        latest = await db.weddings.find_one({"id": w["id"]})
        if latest and plan_of(latest) != plan:
            await release_files(latest)
    return {"url": f"/api/files/{file_id}", "id": file_id}


async def release_files(w: dict) -> None:
    """Let guests see a published invitation's files. metadata.draft is True for a private draft, False for
    a Free site (public, but still counted in the unpaid limit), and absent once paid."""
    paid = bool(w.get("is_paid"))
    change = {"$unset": {"metadata.draft": ""}} if paid else {"$set": {"metadata.draft": False}}
    await db["fs.files"].update_many({**files_of(w), "metadata.draft": {"$exists": True}}, change)
    # Photos it shows that were uploaded for another invitation: visible, but still counted there.
    shown = file_keys(file_ids(normalize_content(w.get("content"))))
    await db["fs.files"].update_many(
        {"_id": {"$in": shown}, "metadata.owner_id": w["owner_id"], "metadata.draft": True}, {"$set": {"metadata.draft": False}},
    )


def parse_range(header: Optional[str], size: int) -> Optional[tuple]:
    """One "bytes=start-end" range, which Safari needs to play audio and video."""
    match = re.fullmatch(r"bytes=(\d{0,15})-(\d{0,15})", header or "")
    if not match or not any(match.groups()):
        return None
    first, last = match.groups()
    if first:
        start, end = int(first), min(int(last), size - 1) if last else size - 1
    else:
        start, end = max(0, size - int(last)), size - 1
    if start >= size or start > end:
        raise HTTPException(status_code=416, detail="Range not satisfiable", headers={"Content-Range": f"bytes */{size}"})
    return start, end


@api_router.get("/files/{file_id}")
async def get_file(file_id: str, request: Request):
    if re.fullmatch(r"[0-9a-f]{32}", file_id):
        key = file_id
    elif ObjectId.is_valid(file_id):
        key = ObjectId(file_id)  # uploaded by an earlier version
    else:
        raise HTTPException(status_code=400, detail="Invalid file id")
    info = await db["fs.files"].find_one({"_id": key})
    meta = (info or {}).get("metadata") or {}
    if not info or meta.get("deleted"):
        raise HTTPException(status_code=404, detail="File not found")
    if meta.get("draft"):  # private until the site is paid for
        token = get_token_from_request(request)
        viewer = await resolve_user(token) if token else None
        if not viewer or viewer["user_id"] != meta.get("owner_id"):
            raise HTTPException(status_code=404, detail="File not found")

    if meta.get("store") == "r2":
        if not photo_store:
            raise HTTPException(status_code=503, detail="File is temporarily unavailable")
        seconds = DRAFT_LINK_SECONDS if meta.get("draft") else LINK_SECONDS
        # Browsers may reuse the redirect, but never past the life of the link.
        return RedirectResponse(photo_store.link(str(key), seconds), status_code=302, headers={
            "Cache-Control": f"{'private' if meta.get('draft') else 'public'}, max-age={seconds // 2}",
        })

    size = info["length"]
    span = parse_range(request.headers.get("range"), size)
    start, end = span or (0, size - 1)
    chunk_size = info["chunkSize"]

    async def body():
        chunks = db["fs.chunks"].find({
            "files_id": key, "n": {"$gte": start // chunk_size, "$lte": end // chunk_size},
        }).sort("n", 1).batch_size(4)
        async for chunk in chunks:
            offset = chunk["n"] * chunk_size
            yield chunk["data"][max(0, start - offset):end + 1 - offset]

    content_type = meta.get("content_type")
    headers = {
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, max-age=3600" if meta.get("draft") else "public, max-age=86400",
        "Content-Length": str(max(0, end - start + 1)),
    }
    if content_type not in SERVABLE_TYPES:  # old uploads may be anything, even a web page
        content_type = "application/octet-stream"
        headers["Content-Disposition"] = "attachment"
    if span:
        headers["Content-Range"] = f"bytes {start}-{end}/{size}"
    return StreamingResponse(body(), status_code=206 if span else 200, media_type=content_type, headers=headers)


# ===========================================================================
# WEDDING CONTENT (owner)
# ===========================================================================
@api_router.get("/wedding")
async def my_wedding(w: dict = Depends(current_wedding)):
    return serialize_wedding(w, include_private=True)


@api_router.get("/invitations")
async def list_invitations(user: dict = Depends(get_current_user)):
    found = await db.weddings.find({"owner_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    items = []
    for w in found:
        content, plan = normalize_content(w.get("content")), plan_of(w)
        sample = title_of(content) == title_of(default_content(content["event_type"]))
        items.append({
            "id": w["id"], "event_type": content["event_type"], "theme": content["theme"],
            "title": "" if sample else title_of(content), "date": content["hero"].get("wedding_date") or "",
            "plan": plan, "is_paid": bool(w.get("is_paid")), "slug": w.get("slug"),
            "is_live": bool(w.get("is_published") and plan and not has_ended(content, plan)),
            "rsvps": await db.rsvps.count_documents({"wedding_id": w["id"]}),
        })
    return items


class NewInvitation(BaseModel):
    event_type: str = Field(max_length=40)


@api_router.post("/invitations")
async def create_invitation(body: NewInvitation, user: dict = Depends(get_current_user)):
    if body.event_type not in EVENTS:
        raise HTTPException(status_code=422, detail="Unknown event")
    await limiter.check(f"invitations:{user['user_id']}", 30, HOUR)
    mine = {"owner_id": user["user_id"]}
    # Uploads from before invitations were separate belong to the only one there is.
    existing = await db.weddings.find(mine, {"id": 1}).to_list(2)
    if len(existing) == 1:
        await db["fs.files"].update_many(
            {"metadata.owner_id": user["user_id"], "metadata.wedding_id": None}, {"$set": {"metadata.wedding_id": existing[0]["id"]}},
        )
    w = new_wedding(user["user_id"], body.event_type)
    await db.weddings.insert_one(dict(w))
    # Counted after adding, so that parallel requests cannot slip past the limits.
    # Buying a plan starts with a draft, so drafts must not stop anyone from paying.
    over = None
    if FREE_PLAN_OPEN and await db.weddings.count_documents({**mine, "is_paid": {"$ne": True}}) > MAX_UNPAID_INVITATIONS:
        over = f"You can have {MAX_UNPAID_INVITATIONS} free or unfinished invitations at a time. Delete one, or move one to a paid plan, to start another."
    elif await db.weddings.count_documents(mine) > MAX_INVITATIONS:
        over = f"You can have {MAX_INVITATIONS} invitations. Delete an old one to start another."
    if over:
        await db.weddings.delete_one({"id": w["id"], **mine})
        raise HTTPException(status_code=409, detail=over)
    return serialize_wedding(w, include_private=True)


class DeleteInvitationBody(BaseModel):
    confirm: str = Field(pattern="^DELETE$")


@api_router.delete("/invitations/{invitation}")
async def delete_invitation(invitation: str, body: DeleteInvitationBody, user: dict = Depends(get_current_user)):
    """Erase one invitation with its replies and photos. Payment records stay for accounting."""
    w = await get_owner_wedding(user, invitation)
    recent = (datetime.now(timezone.utc) - timedelta(minutes=30)).isoformat()
    if await db.payments.find_one({"wedding_id": w["id"], "status": "created", "created_at": {"$gt": recent}}):
        raise HTTPException(status_code=409, detail="A payment for this invitation was started a moment ago. Please try again in 30 minutes.")
    await db.weddings.update_one({"id": w["id"]}, {"$set": {"is_published": False}})  # no new replies
    await db.rsvps.delete_many({"wedding_id": w["id"]})
    keep = await files_in_use(user["user_id"], skip=w["id"])
    await delete_files([f["_id"] async for f in db["fs.files"].find(files_of(w), {"_id": 1}) if str(f["_id"]) not in keep])
    await db.weddings.delete_one({"id": w["id"], "owner_id": user["user_id"]})
    return {"ok": True}


class ContentUpdate(BaseModel):
    section: str = Field(max_length=40)
    data: Any


@api_router.put("/wedding/content")
async def update_content(body: ContentUpdate, invitation: InvitationId = None, user: dict = Depends(get_current_user)):
    await limiter.check(f"content:{user['user_id']}", 600, HOUR)
    try:
        data = clean_section(body.section, body.data)
    except (ContentError, TypeError) as e:
        raise HTTPException(status_code=422, detail=str(e))
    for _ in range(10):
        w = await get_owner_wedding(user, invitation)
        plan = plan_of(w)
        before = normalize_content(w.get("content"))
        changes = {body.section: data}
        if body.section == "event_type":
            if plan and data != before["event_type"]:
                raise HTTPException(status_code=409, detail="A published invitation keeps its event type")
            changes = switch_event(before, data) if data != before["event_type"] else {}
        elif body.section == "theme" and data not in themes_for(before["event_type"]):
            raise HTTPException(status_code=422, detail="That theme is made for another kind of event")
        if plan:
            problem = new_problem(before, normalize_content({**before, body.section: data}), plan)
            if problem:
                raise HTTPException(status_code=402, detail=f"{problem} You can upgrade at the top of your dashboard.")
        # Only this section is written, so saving two sections at once loses neither. If
        # anything changed since the check above, check again: the limits cover them all.
        updated = await db.weddings.find_one_and_update(
            {"id": w["id"], "updated_at": w.get("updated_at"), "plan": w.get("plan")},
            {"$set": {**{f"content.{k}": v for k, v in changes.items()}, "updated_at": now_iso()}},
            projection={"_id": 0}, return_document=ReturnDocument.AFTER,
        )
        if updated:
            break
    else:
        raise HTTPException(status_code=409, detail="Several changes were saved at once. Please save again.")
    shown, now_shown = file_ids(normalize_content(w.get("content"))), file_ids(normalize_content(updated["content"]))
    if plan and now_shown - shown:
        await release_files(updated)
    removed = shown - now_shown
    if removed:
        removed -= await files_in_use(user["user_id"])
        owned = db["fs.files"].find({"_id": {"$in": file_keys(removed)}, "metadata.owner_id": user["user_id"]}, {"_id": 1})
        await delete_files([f["_id"] async for f in owned])
    return serialize_wedding(updated, include_private=True)


class WriteBody(BaseModel):
    section: str = Field(max_length=40)
    field: str = Field(max_length=40)
    style: Literal["emotional", "royal", "funny", "simple"]
    notes: str = Field(min_length=3, max_length=writer.MAX_NOTES)
    title: str = Field(default="", max_length=200)
    previous: str = Field(default="", max_length=writer.MAX_DRAFT)


@api_router.post("/wedding/write")
async def write_for_me(body: WriteBody, w: dict = Depends(current_wedding), user: dict = Depends(get_current_user)):
    """Draft one text from the host's notes. Nothing is saved: they read it, edit it and save it themselves."""
    if not writer.is_on():
        raise HTTPException(status_code=503, detail="The writing helper is not available right now.")
    if (body.section, body.field) not in writer.KINDS or not body.notes.strip():
        raise HTTPException(status_code=422, detail="Add a few words to write from.")
    if plan_of(w) != "premium":
        raise HTTPException(status_code=402, detail="The writing helper is part of Premium.")
    await limiter.check(f"writer:{user['user_id']}", 20, HOUR // 6)
    if not await limiter.allow("writer-site", writer.DRAFTS_PER_DAY, 24 * HOUR):
        logger.error("AI writer: the daily limit for the whole site is reached")
        raise HTTPException(status_code=503, detail="The writing helper is resting. Please try again tomorrow, or write your own text.")
    # Counted before writing, so that parallel requests cannot slip past the limit.
    counted = await db.weddings.find_one_and_update(
        {"id": w["id"], "$or": [{"ai_drafts": None}, {"ai_drafts": {"$lt": writer.DRAFTS_PER_INVITATION}}]},
        {"$inc": {"ai_drafts": 1}}, projection={"ai_drafts": 1}, return_document=ReturnDocument.AFTER,
    )
    if not counted:
        raise HTTPException(status_code=409, detail="You have used all the AI drafts for this invitation. You can still edit your text as much as you like.")
    content = normalize_content(w.get("content"))
    names = title_of(content)
    if names == title_of(default_content(content["event_type"])):
        names = ""  # still the sample names
    prompt = writer.build_prompt(body.section, body.field, body.style, body.notes.strip(), content["event_type"].replace("_", " "), names, body.title.strip(), body.previous.strip())
    try:
        text = await writer.write(prompt)
    except writer.NotUsable:
        raise HTTPException(status_code=422, detail="We could not write from these notes. Add a few facts about your event and try again.")
    except writer.WriterError:
        await db.weddings.update_one({"id": w["id"]}, {"$inc": {"ai_drafts": -1}})
        raise HTTPException(status_code=503, detail="The writing helper did not answer. Please try again in a minute.")
    return {"text": text, "left": max(0, writer.DRAFTS_PER_INVITATION - counted["ai_drafts"])}


class PublishBody(BaseModel):
    plan: Optional[Literal["free"]] = None


@api_router.post("/wedding/publish")
async def publish_wedding(body: Optional[PublishBody] = None, w: dict = Depends(current_wedding), user: dict = Depends(get_current_user)):
    if not plan_of(w):
        if not body or not body.plan:
            raise HTTPException(status_code=402, detail="Choose a plan before publishing")
        if not FREE_PLAN_OPEN:
            raise HTTPException(status_code=403, detail="Free publishing is closed right now")
        blocked = problems(normalize_content(w.get("content")), "free")
        if blocked:
            raise HTTPException(status_code=409, detail=" ".join(blocked))
        chosen = await db.weddings.find_one_and_update(
            {"id": w["id"], "updated_at": w.get("updated_at"), "plan": None, "is_paid": {"$ne": True}},
            {"$set": {"plan": "free", "updated_at": now_iso()}},
            projection={"_id": 0}, return_document=ReturnDocument.AFTER,
        )
        if not chosen:
            raise HTTPException(status_code=409, detail="Your invitation just changed. Please try again.")
        w = chosen
        await release_files(w)
    return serialize_wedding(await publish(w), include_private=True)


# ===========================================================================
# PAYMENT (Razorpay)
# ===========================================================================
async def mark_paid(order: dict, payment_id: str) -> dict:
    """Give a wedding the plan its order was for. Safe to call more than once."""
    paid_at = now_iso()
    await db.payments.update_one(
        {"_id": order["_id"], "status": {"$ne": "paid"}},
        {"$set": {"status": "paid", "payment_id": payment_id, "paid_at": paid_at}},
    )
    bought = order.get("plan") or "premium"  # orders from before plans existed
    for _ in range(10):
        w = await db.weddings.find_one({"id": order["wedding_id"]}, {"_id": 0})
        if not w:
            logger.error("Payment received for order %s but its wedding no longer exists", order["_id"])
            return None
        current = paid_plan_of(w)
        counted = order["_id"] in (w.get("paid_orders") or []) or (current and w.get("payment", {}).get("order_id") == order["_id"])
        if not counted and current != order.get("base_plan"):
            logger.error("Order %s was paid after another payment for the same site; refund may be due", order["_id"])
        if counted or (current and RANK[bought] <= RANK[current]):
            await release_files(w)  # an earlier attempt may have stopped halfway
            return w if w.get("slug") else await publish(w)
        updated = await db.weddings.find_one_and_update(
            # Only if no other payment was counted in between.
            {"id": w["id"], "paid_orders": w.get("paid_orders"), "is_paid": w.get("is_paid")},
            {
                "$set": {
                    "is_paid": True, "plan": bought, "updated_at": now_iso(),
                    "payment": {
                        "order_id": order["_id"], "payment_id": payment_id, "status": "paid",
                        "amount": order["amount"] // 100, "paid_at": paid_at,
                    },
                    "paid_total": (w.get("paid_total") or 0) + order["amount"] // 100,
                },
                "$push": {"paid_orders": order["_id"]},
            },
            projection={"_id": 0}, return_document=ReturnDocument.AFTER,
        )
        if updated:
            await release_files(updated)
            return await publish(updated)
    raise HTTPException(status_code=503, detail="Your payment arrived. Please refresh the page in a moment.")


async def razorpay_call(func, *args):
    try:
        return await asyncio.to_thread(func, *args, timeout=15)
    except Exception as e:
        logger.error("Razorpay request failed: %s", type(e).__name__)
        raise HTTPException(status_code=502, detail="The payment service is not responding. Please try again.")


class OrderBody(BaseModel):
    plan: Literal["classic", "premium"] = "premium"


@api_router.post("/payments/create-order")
async def create_order(body: Optional[OrderBody] = None, w: dict = Depends(current_wedding), user: dict = Depends(get_current_user)):
    await limiter.check(f"order:{user['user_id']}", 20, HOUR)
    plan = (body or OrderBody()).plan
    current = paid_plan_of(w)
    if current and RANK[plan] <= RANK[current]:
        return {"already_paid": True}
    amount = amount_due(w, plan) * 100  # paise

    # Reuse an open order, so a retry cannot charge twice. If one was in fact paid
    # (say the browser closed too early), count that instead of asking for more money.
    order_id = None
    opened = await db.payments.find(
        {"wedding_id": w["id"], "status": "created", "key_id": RAZORPAY_KEY_ID}, sort=[("created_at", -1)],
    ).to_list(4)
    for existing in opened:
        remote = await razorpay_call(razor_client.order.fetch, existing["_id"])
        if remote.get("status") == "paid":
            await mark_paid(existing, "")
            return {"already_paid": True}
        same = (existing.get("plan") or "premium", existing.get("base_plan"), existing["amount"]) == (plan, current, amount)
        if same and not order_id:
            order_id = existing["_id"]
    # Never take money for a plan that the invitation does not fit.
    blocked = problems(normalize_content(w.get("content")), plan)
    if blocked:
        raise HTTPException(status_code=409, detail=" ".join(blocked))
    if not order_id:
        order = await razorpay_call(razor_client.order.create, {
            "amount": amount,
            "currency": "INR",
            "payment_capture": 1,
            "receipt": f"wed_{w['id'][:20]}",
            "notes": {"wedding_id": w["id"], "owner_id": user["user_id"], "plan": plan},
        })
        order_id = order["id"]
        await db.payments.insert_one({
            "_id": order_id, "wedding_id": w["id"], "owner_id": user["user_id"], "amount": amount,
            "currency": "INR", "key_id": RAZORPAY_KEY_ID, "status": "created", "created_at": now_iso(),
            "plan": plan, "base_plan": current,
        })
    return {
        "order_id": order_id,
        "amount": amount,
        "currency": "INR",
        "key_id": RAZORPAY_KEY_ID,
        "plan": PLANS[plan]["name"],
        "name": user.get("name"),
        "email": user.get("email"),
    }


class VerifyBody(BaseModel):
    razorpay_order_id: str = Field(max_length=100)
    razorpay_payment_id: str = Field(max_length=100)
    razorpay_signature: str = Field(max_length=200)


def signature_ok(secret: str, message: bytes, signature: str) -> bool:
    expected = hmac.new(secret.encode(), message, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected.encode(), signature.encode())


@api_router.post("/payments/verify")
async def verify_payment(body: VerifyBody, user: dict = Depends(get_current_user)):
    message = f"{body.razorpay_order_id}|{body.razorpay_payment_id}".encode()
    # The signature proves the order was paid; the lookup proves it is this user's order.
    order = await db.payments.find_one({"_id": body.razorpay_order_id, "owner_id": user["user_id"]})
    if not signature_ok(RAZORPAY_KEY_SECRET, message, body.razorpay_signature) or not order:
        raise HTTPException(status_code=400, detail="Payment verification failed")
    w = await mark_paid(order, body.razorpay_payment_id)
    if not w:
        raise HTTPException(status_code=404, detail="Wedding not found")
    return {"success": True, "slug": w["slug"], "wedding": serialize_wedding(w, include_private=True)}


@api_router.post("/payments/webhook")
async def razorpay_webhook(request: Request):
    """Razorpay calls this itself, so a payment counts even if the browser closed."""
    if not RAZORPAY_WEBHOOK_SECRET:
        raise HTTPException(status_code=404, detail="Not found")
    raw = await request.body()
    if not signature_ok(RAZORPAY_WEBHOOK_SECRET, raw, request.headers.get("x-razorpay-signature", "")):
        raise HTTPException(status_code=400, detail="Invalid signature")
    try:
        event = json.loads(raw)
        if event["event"] not in ("payment.captured", "order.paid"):
            return {"ok": True}
        payment = event["payload"]["payment"]["entity"]
        order_id, payment_id, amount = payment["order_id"], payment["id"], payment["amount"]
    except (ValueError, KeyError, TypeError):
        raise HTTPException(status_code=400, detail="Unexpected payload")
    order = await db.payments.find_one({"_id": str(order_id)})
    if order and amount >= order["amount"]:
        await mark_paid(order, str(payment_id))
    elif order:
        logger.error("Webhook amount does not match order %s", order["_id"])
    return {"ok": True}


# ===========================================================================
# PUBLIC WEDDING SITE
# ===========================================================================
async def find_public_wedding(slug: str) -> dict:
    w = await db.weddings.find_one({"slug": slug, "is_published": True}, {"_id": 0})
    if not w or not plan_of(w):
        raise HTTPException(status_code=404, detail="Invitation not found")
    if has_ended(normalize_content(w.get("content")), plan_of(w)):
        raise HTTPException(status_code=410, detail="This celebration has ended")
    return w


@api_router.get("/public/wedding/{slug}")
async def public_wedding(slug: str, request: Request):
    ip = client_ip(request)
    await limiter.check(f"view:{ip}", 300, 300)
    w = await find_public_wedding(slug)
    # Count each visitor once an hour, so refreshing does not inflate the number.
    if await limiter.allow(f"visit:{w['id']}:{ip}", 1, HOUR):
        await db.weddings.update_one({"id": w["id"]}, {"$inc": {"visitor_count": 1}})
    content = normalize_content(w.get("content"))
    content.pop("notifications")
    # Answers to another event's questions stay saved for the owner, but never leave the server.
    asked = EVENTS[content["event_type"]]["details"]
    content["details"] = {k: v for k, v in content["details"].items() if k in asked}
    return {"slug": w["slug"], "content": content, "branding": plan_of(w) == "free",
            "is_over": is_over(content) and bool(content["thanks"].get("enabled"))}


# ===========================================================================
# RSVP
# ===========================================================================
class RsvpBody(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    phone: str = Field(pattern=r"^[0-9+()\-. ]{3,25}$")
    attending: bool
    guests: int = Field(default=1, ge=0, le=20)
    message: str = Field(default="", max_length=300)  # a wish for the hosts

    @field_validator("message")
    @classmethod
    def clean_message(cls, value: str) -> str:
        lines = [" ".join(line.split()) for line in value.splitlines()]
        return "\n".join(line for line in lines if line)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = " ".join(value.split())
        if not value:
            raise ValueError("Please enter your name")
        return value


@api_router.post("/public/wedding/{slug}/rsvp")
async def submit_rsvp(slug: str, body: RsvpBody, request: Request, background: BackgroundTasks):
    # Generous, because a whole family may share one connection.
    await limiter.check(f"rsvp:{client_ip(request)}", 30, HOUR)
    w = await find_public_wedding(slug)
    if await db.rsvps.count_documents({"wedding_id": w["id"]}, limit=MAX_RSVPS_PER_WEDDING) >= MAX_RSVPS_PER_WEDDING:
        raise HTTPException(status_code=409, detail="This event is no longer accepting RSVPs online")
    doc = {
        "id": str(uuid.uuid4()),
        "wedding_id": w["id"],
        "name": body.name,
        "phone": body.phone.strip(),
        "attending": body.attending,
        "guests": max(1, body.guests) if body.attending else 0,
        "message": body.message,
        "created_at": now_iso(),
    }
    await db.rsvps.insert_one(dict(doc))
    # Guests are never turned away by the plan. Extra replies wait for the owner to upgrade.
    limit = PLANS[plan_of(w)]["rsvps"]
    if limit and await db.rsvps.count_documents({"wedding_id": w["id"]}, limit=limit + 1) > limit:
        return {"success": True, "id": doc["id"]}

    # The RSVP is saved; a problem with the email must not make the guest see an error.
    try:
        content = normalize_content(w.get("content"))
        if content["notifications"].get("email_enabled", True) and resend.api_key:
            owner = await db.users.find_one({"user_id": w["owner_id"]}, {"email": 1})
            if owner and owner.get("email") and await limiter.allow(f"rsvp-mail:{w['id']}", 30, HOUR):
                background.add_task(send_rsvp_email_safe, owner["email"], title_of(content) or "Your event", doc)
    except Exception:
        logger.exception("RSVP email could not be queued")

    return {"success": True, "id": doc["id"]}


async def visible_rsvps(w: dict) -> list:
    """Newest first. A plan with a limit shows the earliest replies up to it."""
    limit = PLANS[plan_of(w) or "free"]["rsvps"] or MAX_RSVPS_PER_WEDDING
    rows = await db.rsvps.find({"wedding_id": w["id"]}, {"_id": 0}).sort([("created_at", 1), ("id", 1)]).to_list(limit)
    return rows[::-1]


@api_router.get("/wedding/rsvps")
async def list_rsvps(w: dict = Depends(current_wedding)):
    return await visible_rsvps(w)


@api_router.get("/wedding/guest-list.csv")
async def guest_list(w: dict = Depends(current_wedding)):
    if not PLANS[plan_of(w) or "free"]["guest_list"]:
        raise HTTPException(status_code=402, detail="The guest list download is part of Premium")
    out = io.StringIO()
    rows = csv.writer(out)
    rows.writerow(["Name", "Phone", "Attending", "Guests", "Replied on", "Wish"])
    for r in reversed(await visible_rsvps(w)):
        # Text starting with = or similar would run as a formula in Excel.
        name, wish = (f"'{text}" if text[:1] in ("=", "+", "-", "@") else text for text in (r["name"], r.get("message") or ""))
        rows.writerow([name, r["phone"], "Yes" if r["attending"] else "No", r["guests"], r["created_at"][:10], wish])
    return Response("\ufeff" + out.getvalue(), media_type="text/csv; charset=utf-8",  # the mark makes Excel read UTF-8
                    headers={"Content-Disposition": 'attachment; filename="guest-list.csv"', "Cache-Control": "no-store"})


@api_router.delete("/wedding/rsvps/{rsvp_id}")
async def delete_rsvp(rsvp_id: str, w: dict = Depends(current_wedding)):
    result = await db.rsvps.delete_one({"id": rsvp_id, "wedding_id": w["id"]})
    if not result.deleted_count:
        raise HTTPException(status_code=404, detail="RSVP not found")
    return {"ok": True}


@api_router.get("/wedding/stats")
async def wedding_stats(w: dict = Depends(current_wedding)):
    rows = await visible_rsvps(w)
    yes = [r for r in rows if r["attending"]]
    return {
        "visitors": w.get("visitor_count", 0),
        "total_rsvps": len(rows),
        "waiting_rsvps": await db.rsvps.count_documents({"wedding_id": w["id"]}) - len(rows),
        "confirmed_guests": sum(r["guests"] for r in yes),
        "attending_count": len(yes),
        "declined_count": len(rows) - len(yes),
    }


@api_router.get("/")
async def root():
    return {"message": "ForeverBegins API", "price": price_now("premium")}


@api_router.get("/health")
async def health():
    try:
        await asyncio.wait_for(db.command("ping"), timeout=5)
    except Exception:
        raise HTTPException(status_code=503, detail="Database unavailable")
    return {"status": "ok"}


@api_router.get("/my-ip")
async def my_ip(request: Request):
    """The address rate limits apply to. Used once after deploying to check TRUSTED_PROXY_HOPS."""
    return {"ip": client_ip(request)}


@api_router.api_route("/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"], include_in_schema=False)
async def unknown_api_route(path: str):
    raise HTTPException(status_code=404, detail="Not found")


app.include_router(api_router)

# ---------------------------------------------------------------------------
# Built frontend. Serving it from the same address as the API keeps login
# cookies first-party. Skipped when the folder is absent (local development).
# ---------------------------------------------------------------------------
FRONTEND_DIR = Path(os.environ.get('FRONTEND_DIR', ROOT_DIR / 'static')).resolve()
if (FRONTEND_DIR / 'index.html').is_file():
    class ImmutableFiles(StaticFiles):
        def file_response(self, *args, **kwargs):
            response = super().file_response(*args, **kwargs)
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            return response

    app.mount("/static", GZipMiddleware(ImmutableFiles(directory=FRONTEND_DIR / 'static')))

    @app.api_route("/{path:path}", methods=["GET", "HEAD"], include_in_schema=False)
    async def frontend(path: str):
        target = (FRONTEND_DIR / path).resolve()
        if path and target.is_relative_to(FRONTEND_DIR) and target.is_file():
            return FileResponse(target)
        return FileResponse(FRONTEND_DIR / 'index.html', headers={"Cache-Control": "no-cache"})


# The last one added runs first.
app.add_middleware(BodyLimitMiddleware)
app.add_middleware(CsrfMiddleware, allowed_origins=[PUBLIC_APP_URL, *CORS_ORIGINS])
if CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_credentials=True,
        allow_origins=CORS_ORIGINS,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )
app.add_middleware(SecurityHeadersMiddleware)


# ---------------------------------------------------------------------------
# Startup
# ---------------------------------------------------------------------------
async def import_open_orders():
    """Orders created before the payments collection existed."""
    async for w in db.weddings.find({"payment.order_id": {"$exists": True}}, {"id": 1, "owner_id": 1, "payment": 1}):
        p = w["payment"]
        await db.payments.update_one({"_id": p["order_id"]}, {"$setOnInsert": {
            "wedding_id": w["id"], "owner_id": w["owner_id"], "amount": int(p.get("amount", WEDDING_PRICE_INR)) * 100,
            "currency": "INR", "status": p.get("status", "created"), "payment_id": p.get("payment_id"),
            "created_at": p.get("paid_at") or now_iso(),
        }}, upsert=True)


async def prepare_database():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("user_id", unique=True)
    await db.weddings.create_index("first_for", unique=True, partialFilterExpression={"first_for": {"$type": "string"}})
    await db.weddings.create_index([("owner_id", 1), ("updated_at", -1)])
    if "owner_unique" in await db.weddings.index_information():  # from when an account had one invitation
        await db.weddings.drop_index("owner_unique")
    try:
        await db.weddings.create_index("slug", unique=True, name="slug_unique", partialFilterExpression={"slug": {"$type": "string"}})
    except (DuplicateKeyError, OperationFailure) as e:
        logger.error("Could not add the unique link index: %s", e)
    await db.weddings.create_index("id")
    await db.rsvps.create_index([("wedding_id", 1), ("created_at", -1)])
    await db.payments.create_index("wedding_id")
    await db["fs.files"].create_index("metadata.owner_id")
    await db["fs.files"].create_index("metadata.draft", sparse=True)
    await db["fs.files"].create_index("metadata.store", sparse=True)
    await db["fs.chunks"].create_index([("files_id", 1), ("n", 1)], unique=True)
    for name in ("rate_limits", "revoked_tokens", "password_resets"):
        await db[name].create_index("expires_at", expireAfterSeconds=0)
    await import_open_orders()
    await seed_admin()
    if RAZORPAY_KEY_ID.startswith("rzp_test_"):
        logger.warning("Razorpay is in TEST mode: anyone can unlock a site with a test card")
    if not RAZORPAY_WEBHOOK_SECRET:
        logger.warning("RAZORPAY_WEBHOOK_SECRET is not set: payments are missed if the browser closes early")


async def seed_admin():
    """Demo owner account. It has no special powers over other accounts."""
    email = os.environ.get("ADMIN_EMAIL", "admin@ForeverBegins.com").lower()
    password = os.environ["ADMIN_PASSWORD"]
    if len(password) < 12:
        raise RuntimeError("ADMIN_PASSWORD must be at least 12 characters")
    existing = await db.users.find_one({"email": email})
    if not existing:
        try:
            await db.users.insert_one({
                "user_id": f"user_{uuid.uuid4().hex}",
                "email": email,
                "name": "Demo Owner",
                "password_hash": hash_password(password),
                "auth_provider": "email",
                "email_verified": True,
                "token_version": 0,
                "picture": None,
                "created_at": now_iso(),
            })
            logger.info("Seeded admin user")
        except DuplicateKeyError:  # another worker did it
            pass
    elif not verify_password(password, existing.get("password_hash")):
        await db.users.update_one(
            {"email": email},
            {"$set": {"password_hash": hash_password(password), "email_verified": True}, "$inc": {"token_version": 1}},
        )
