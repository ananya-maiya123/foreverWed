from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import hmac
import hashlib
import logging
import secrets
import re
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Any, Dict

import asyncio
import jwt
import bcrypt
import razorpay
import requests
import resend
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, UploadFile, File, Depends
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
from bson import ObjectId
from pydantic import BaseModel, Field, EmailStr

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("ForeverBegins")

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
fs_bucket = AsyncIOMotorGridFSBucket(db)

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"
WEDDING_PRICE_INR = int(os.environ.get('WEDDING_PRICE_INR', '1499'))

razor_client = razorpay.Client(auth=(os.environ['RAZORPAY_KEY_ID'], os.environ['RAZORPAY_KEY_SECRET']))

resend.api_key = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')


def _send_rsvp_email(to_email: str, couple: str, rsvp: dict):
    attending = "Joyfully Accepts" if rsvp.get("attending") else "Regretfully Declines"
    html = f"""
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#FAF9F6;border:1px solid #E5E0D8;border-radius:16px;overflow:hidden">
      <div style="background:#C27A7E;color:#fff;padding:24px 28px">
        <div style="font-size:13px;letter-spacing:3px;text-transform:uppercase;opacity:.85">New RSVP</div>
        <div style="font-size:24px;margin-top:6px">{couple}</div>
      </div>
      <div style="padding:24px 28px;color:#2C2C2C">
        <p style="margin:0 0 16px">You have a new RSVP response for your wedding website 🎉</p>
        <table style="width:100%;border-collapse:collapse;font-size:15px">
          <tr><td style="padding:8px 0;color:#5C564F">Name</td><td style="padding:8px 0;text-align:right;font-weight:600">{rsvp.get('name')}</td></tr>
          <tr><td style="padding:8px 0;color:#5C564F">Phone</td><td style="padding:8px 0;text-align:right">{rsvp.get('phone')}</td></tr>
          <tr><td style="padding:8px 0;color:#5C564F">Response</td><td style="padding:8px 0;text-align:right;font-weight:600">{attending}</td></tr>
          <tr><td style="padding:8px 0;color:#5C564F">Guests</td><td style="padding:8px 0;text-align:right">{rsvp.get('guests')}</td></tr>
        </table>
      </div>
      <div style="padding:16px 28px;background:#F4EFEB;color:#5C564F;font-size:12px;text-align:center">Sent with love by ForeverBegins</div>
    </div>
    """
    resend.Emails.send({
        "from": f"ForeverBegins <{SENDER_EMAIL}>",
        "to": [to_email],
        "subject": f"New RSVP: {rsvp.get('name')} {'is coming!' if rsvp.get('attending') else 'can’t make it'}",
        "html": html,
    })


def send_rsvp_email_safe(to_email: str, couple: str, rsvp: dict):
    try:
        _send_rsvp_email(to_email, couple, rsvp)
    except Exception as e:
        logger.warning(f"RSVP email not sent to {to_email}: {e}")

app = FastAPI(title="ForeverBegins API")
api_router = APIRouter(prefix="/api")

EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def set_auth_cookie(response: Response, token: str, name: str = "access_token"):
    response.set_cookie(
        key=name, value=token, httponly=True, secure=True, samesite="none",
        max_age=7 * 24 * 3600, path="/",
    )


def slugify(text: str) -> str:
    base = re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')
    return base or "wedding"


async def get_token_from_request(request: Request) -> Optional[str]:
    token = request.cookies.get("access_token") or request.cookies.get("session_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    return token


async def resolve_user(token: str) -> Optional[dict]:
    if not token:
        return None
    # Try JWT first
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") == "access":
            user = await db.users.find_one({"user_id": payload["sub"]}, {"_id": 0, "password_hash": 0})
            if user:
                return user
    except jwt.InvalidTokenError:
        pass
    # Try Emergent session token
    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if session:
        expires_at = session.get("expires_at")
        if isinstance(expires_at, str):
            expires_at = datetime.fromisoformat(expires_at)
        if expires_at and expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at and expires_at >= datetime.now(timezone.utc):
            user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0, "password_hash": 0})
            if user:
                return user
    return None


async def get_current_user(request: Request) -> dict:
    token = await get_token_from_request(request)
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


# ---------------------------------------------------------------------------
# Default wedding content
# ---------------------------------------------------------------------------
def default_content() -> dict:
    return {
        "ForeverBegins": {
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


def serialize_wedding(w: dict, include_private: bool = False) -> dict:
    data = {
        "id": w["id"],
        "slug": w.get("slug"),
        "is_paid": w.get("is_paid", False),
        "is_published": w.get("is_published", False),
        "content": w.get("content", default_content()),
        "created_at": w.get("created_at"),
        "updated_at": w.get("updated_at"),
    }
    if include_private:
        data["owner_id"] = w.get("owner_id")
        data["visitor_count"] = w.get("visitor_count", 0)
        data["payment"] = w.get("payment", {})
    return data


async def get_owner_wedding(user: dict) -> dict:
    w = await db.weddings.find_one({"owner_id": user["user_id"]}, {"_id": 0})
    if not w:
        w = {
            "id": str(uuid.uuid4()),
            "owner_id": user["user_id"],
            "slug": None,
            "is_paid": False,
            "is_published": False,
            "visitor_count": 0,
            "payment": {},
            "content": default_content(),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.weddings.insert_one(dict(w))
    return w


# ===========================================================================
# AUTH ROUTES
# ===========================================================================
class RegisterBody(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)


class LoginBody(BaseModel):
    email: EmailStr
    password: str


@api_router.post("/auth/register")
async def register(body: RegisterBody, response: Response):
    email = body.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    doc = {
        "user_id": user_id,
        "email": email,
        "name": body.name.strip(),
        "password_hash": hash_password(body.password),
        "auth_provider": "email",
        "picture": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    token = create_access_token(user_id, email)
    set_auth_cookie(response, token)
    return {"user": public_user(doc), "token": token}


@api_router.post("/auth/login")
async def login(body: LoginBody, response: Response):
    email = body.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not user.get("password_hash") or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["user_id"], email)
    set_auth_cookie(response, token)
    return {"user": public_user(user), "token": token}


@api_router.post("/auth/google/session")
async def google_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    try:
        r = requests.get(EMERGENT_SESSION_URL, headers={"X-Session-ID": session_id}, timeout=30)
        r.raise_for_status()
        data = r.json()
    except Exception as e:
        logger.error(f"Emergent session fetch failed: {e}")
        raise HTTPException(status_code=401, detail="Google authentication failed")

    email = data["email"].lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"user_id": user_id}, {"$set": {"name": data.get("name"), "picture": data.get("picture")}})
        user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_doc = {
            "user_id": user_id,
            "email": email,
            "name": data.get("name"),
            "picture": data.get("picture"),
            "auth_provider": "google",
            "password_hash": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.users.insert_one(dict(user_doc))

    session_token = data["session_token"]
    await db.user_sessions.update_one(
        {"session_token": session_token},
        {"$set": {
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }},
        upsert=True,
    )
    set_auth_cookie(response, session_token, name="session_token")
    return {"user": public_user(user_doc), "token": session_token}


@api_router.get("/auth/me")
async def auth_me(user: dict = Depends(get_current_user)):
    return public_user(user)


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = await get_token_from_request(request)
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ===========================================================================
# FILE UPLOAD (GridFS)
# ===========================================================================
@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    data = await file.read()
    file_id = await fs_bucket.upload_from_stream(
        file.filename or "file",
        data,
        metadata={"content_type": file.content_type or "application/octet-stream", "owner_id": user["user_id"]},
    )
    return {"url": f"/api/files/{str(file_id)}", "id": str(file_id)}


@api_router.get("/files/{file_id}")
async def get_file(file_id: str):
    try:
        oid = ObjectId(file_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid file id")
    try:
        stream = await fs_bucket.open_download_stream(oid)
    except Exception:
        raise HTTPException(status_code=404, detail="File not found")
    content_type = (stream.metadata or {}).get("content_type", "application/octet-stream")
    data = await stream.read()

    def iterator():
        yield data

    return StreamingResponse(iterator(), media_type=content_type, headers={"Cache-Control": "public, max-age=86400"})


# ===========================================================================
# WEDDING CONTENT (owner)
# ===========================================================================
@api_router.get("/wedding")
async def my_wedding(user: dict = Depends(get_current_user)):
    w = await get_owner_wedding(user)
    return serialize_wedding(w, include_private=True)


class ContentUpdate(BaseModel):
    section: str
    data: Any


@api_router.put("/wedding/content")
async def update_content(body: ContentUpdate, user: dict = Depends(get_current_user)):
    w = await get_owner_wedding(user)
    content = w.get("content", default_content())
    content[body.section] = body.data
    await db.weddings.update_one(
        {"id": w["id"]},
        {"$set": {"content": content, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    updated = await db.weddings.find_one({"id": w["id"]}, {"_id": 0})
    return serialize_wedding(updated, include_private=True)


@api_router.post("/wedding/publish")
async def publish_wedding(user: dict = Depends(get_current_user)):
    w = await get_owner_wedding(user)
    if not w.get("is_paid"):
        raise HTTPException(status_code=402, detail="Payment required before publishing")
    if not w.get("slug"):
        c = w.get("content", {}).get("hero", {})
        base = slugify(f"{c.get('bride_name','')}-{c.get('groom_name','')}")
        slug = f"{base}-{uuid.uuid4().hex[:6]}"
    else:
        slug = w["slug"]
    await db.weddings.update_one({"id": w["id"]}, {"$set": {"is_published": True, "slug": slug, "updated_at": datetime.now(timezone.utc).isoformat()}})
    updated = await db.weddings.find_one({"id": w["id"]}, {"_id": 0})
    return serialize_wedding(updated, include_private=True)


# ===========================================================================
# PAYMENT (Razorpay)
# ===========================================================================
@api_router.post("/payments/create-order")
async def create_order(user: dict = Depends(get_current_user)):
    w = await get_owner_wedding(user)
    if w.get("is_paid"):
        return {"already_paid": True}
    amount = WEDDING_PRICE_INR * 100  # paise
    order = razor_client.order.create({
        "amount": amount,
        "currency": "INR",
        "payment_capture": 1,
        "receipt": f"wed_{w['id'][:20]}",
        "notes": {"wedding_id": w["id"], "owner_id": user["user_id"]},
    })
    await db.weddings.update_one({"id": w["id"]}, {"$set": {"payment.order_id": order["id"], "payment.status": "created"}})
    return {
        "order_id": order["id"],
        "amount": amount,
        "currency": "INR",
        "key_id": os.environ['RAZORPAY_KEY_ID'],
        "name": user.get("name"),
        "email": user.get("email"),
    }


class VerifyBody(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


@api_router.post("/payments/verify")
async def verify_payment(body: VerifyBody, user: dict = Depends(get_current_user)):
    w = await get_owner_wedding(user)
    expected = hmac.new(
        os.environ['RAZORPAY_KEY_SECRET'].encode(),
        f"{body.razorpay_order_id}|{body.razorpay_payment_id}".encode(),
        hashlib.sha256,
    ).hexdigest()
    if not hmac.compare_digest(expected, body.razorpay_signature):
        raise HTTPException(status_code=400, detail="Payment verification failed")

    # Generate slug + publish on successful payment
    c = w.get("content", {}).get("hero", {})
    names = f"{c.get('bride_name', '')}-{c.get('groom_name', '')}"
    slug = w.get("slug") or f"{slugify(names)}-{uuid.uuid4().hex[:6]}"
    await db.weddings.update_one(
        {"id": w["id"]},
        {"$set": {
            "is_paid": True,
            "is_published": True,
            "slug": slug,
            "payment.payment_id": body.razorpay_payment_id,
            "payment.order_id": body.razorpay_order_id,
            "payment.status": "paid",
            "payment.amount": WEDDING_PRICE_INR,
            "payment.paid_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    updated = await db.weddings.find_one({"id": w["id"]}, {"_id": 0})
    return {"success": True, "slug": slug, "wedding": serialize_wedding(updated, include_private=True)}


# ===========================================================================
# PUBLIC WEDDING SITE
# ===========================================================================
@api_router.get("/public/wedding/{slug}")
async def public_wedding(slug: str):
    w = await db.weddings.find_one({"slug": slug, "is_published": True, "is_paid": True}, {"_id": 0})
    if not w:
        raise HTTPException(status_code=404, detail="Wedding website not found")
    await db.weddings.update_one({"id": w["id"]}, {"$inc": {"visitor_count": 1}})
    return {"slug": w["slug"], "content": w.get("content", default_content())}


# ===========================================================================
# RSVP
# ===========================================================================
class RsvpBody(BaseModel):
    name: str
    phone: str
    attending: bool
    guests: int = 1


@api_router.post("/public/wedding/{slug}/rsvp")
async def submit_rsvp(slug: str, body: RsvpBody):
    w = await db.weddings.find_one({"slug": slug, "is_published": True}, {"_id": 0})
    if not w:
        raise HTTPException(status_code=404, detail="Wedding website not found")
    doc = {
        "id": str(uuid.uuid4()),
        "wedding_id": w["id"],
        "name": body.name.strip(),
        "phone": body.phone.strip(),
        "attending": body.attending,
        "guests": max(1, body.guests) if body.attending else 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.rsvps.insert_one(dict(doc))

    # Notify owner by email (non-blocking, best-effort)
    try:
        content = w.get("content", {})
        notif = content.get("notifications", {}) or {}
        if notif.get("email_enabled", True) and resend.api_key:
            owner = await db.users.find_one({"user_id": w["owner_id"]}, {"_id": 0})
            if owner and owner.get("email"):
                hero = content.get("hero", {})
                couple = f"{hero.get('bride_name', '')} & {hero.get('groom_name', '')}".strip(" &") or "Your Wedding"
                asyncio.create_task(asyncio.to_thread(send_rsvp_email_safe, owner["email"], couple, doc))
    except Exception as e:
        logger.error(f"RSVP email notify failed: {e}")

    return {"success": True, "id": doc["id"]}


@api_router.get("/wedding/rsvps")
async def list_rsvps(user: dict = Depends(get_current_user)):
    w = await get_owner_wedding(user)
    rsvps = await db.rsvps.find({"wedding_id": w["id"]}, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return rsvps


@api_router.get("/wedding/stats")
async def wedding_stats(user: dict = Depends(get_current_user)):
    w = await get_owner_wedding(user)
    rsvps = await db.rsvps.find({"wedding_id": w["id"]}, {"_id": 0}).to_list(5000)
    total_rsvps = len(rsvps)
    confirmed_guests = sum(r.get("guests", 0) for r in rsvps if r.get("attending"))
    attending_count = sum(1 for r in rsvps if r.get("attending"))
    return {
        "visitors": w.get("visitor_count", 0),
        "total_rsvps": total_rsvps,
        "confirmed_guests": confirmed_guests,
        "attending_count": attending_count,
        "declined_count": total_rsvps - attending_count,
    }


@api_router.get("/")
async def root():
    return {"message": "ForeverBegins API", "price": WEDDING_PRICE_INR}


# ---------------------------------------------------------------------------
app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("user_id", unique=True)
    await db.weddings.create_index("slug")
    await db.weddings.create_index("owner_id")
    await db.user_sessions.create_index("session_token")
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@ForeverBegins.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "Wedding@499")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "user_id": f"user_{uuid.uuid4().hex[:12]}",
            "email": admin_email,
            "name": "Demo Owner",
            "password_hash": hash_password(admin_password),
            "auth_provider": "email",
            "picture": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user")
    elif not verify_password(admin_password, existing.get("password_hash", "")):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})


@app.on_event("shutdown")
async def shutdown():
    client.close()
