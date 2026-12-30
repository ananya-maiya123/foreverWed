"""Security regression tests."""
import hashlib
import hmac
import io
import itertools
import json
import os
import re
import time
import uuid
from concurrent.futures import ThreadPoolExecutor

import pytest
import requests
from PIL import Image

BASE = os.environ["REACT_APP_BACKEND_URL"]
API = f"{BASE}/api"
PASSWORD = "Pass@12345"
_ips = itertools.count(1)


def new_ip():
    n = next(_ips)
    return f"10.9.{n // 250}.{n % 250 + 1}"


class User:
    def __init__(self, email=None):
        self.email = email or f"{uuid.uuid4().hex[:10]}@example.com"
        self.ip = new_ip()
        r = self.call("POST", "/auth/register", json={"name": "Test", "email": self.email, "password": PASSWORD})
        assert r.status_code == 200, r.text
        self.token = r.json()["token"]
        self.id = r.json()["user"]["user_id"]

    def call(self, method, path, **kw):
        headers = {"X-Forwarded-For": self.ip, **kw.pop("headers", {})}
        if getattr(self, "token", None):
            headers.setdefault("Authorization", f"Bearer {self.token}")
        return requests.request(method, API + path, headers=headers, timeout=30, **kw)

    def pay(self, database):
        self.call("GET", "/wedding")
        slug = f"t-{uuid.uuid4().hex[:8]}"
        database.weddings.update_one({"owner_id": self.id}, {"$set": {"is_paid": True, "is_published": True, "slug": slug}})
        return slug

    def save(self, section, data):
        return self.call("PUT", "/wedding/content", json={"section": section, "data": data})


def sign(order, payment):
    return hmac.new(b"fake-key-secret", f"{order}|{payment}".encode(), hashlib.sha256).hexdigest()


def verify_body(order, payment="pay_1"):
    return {"razorpay_order_id": order, "razorpay_payment_id": payment, "razorpay_signature": sign(order, payment)}


def last_email(emails):
    """Emails go out just after the response, so give them a moment."""
    for _ in range(100):
        if emails:
            return emails[-1]
        time.sleep(0.05)
    raise AssertionError("no email was sent")


def photo(fmt="JPEG", size=(40, 30), **kw):
    buf = io.BytesIO()
    Image.new("RGB", size, "red").save(buf, fmt, **kw)
    return buf.getvalue()


# ---------- Accounts and sessions ----------
def test_logout_ends_the_session():
    u = User()
    assert u.call("POST", "/auth/logout").status_code == 200
    assert u.call("GET", "/auth/me").status_code == 401


def test_cookie_flags():
    r = requests.post(f"{API}/auth/login", json={"email": User().email, "password": PASSWORD}, headers={"X-Forwarded-For": new_ip()})
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "secure" in cookie and "samesite=lax" in cookie


@pytest.mark.parametrize("change", ["alg_none", "wrong_key", "no_expiry"])
def test_forged_tokens_rejected(change):
    import jwt
    u = User()
    claims = jwt.decode(u.token, options={"verify_signature": False})
    if change == "alg_none":
        token = jwt.encode(claims, None, algorithm="none")
    elif change == "wrong_key":
        token = jwt.encode(claims, "y" * 40, algorithm="HS256")
    else:
        claims.pop("exp")
        token = jwt.encode(claims, os.environ["JWT_SECRET"], algorithm="HS256")
    assert u.call("GET", "/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401


def test_login_guessing_is_limited():
    u = User()
    codes = [u.call("POST", "/auth/login", json={"email": u.email, "password": "wrong"}).status_code for _ in range(12)]
    assert codes[:10] == [401] * 10 and codes[10:] == [429, 429]


def test_forged_forwarded_header_does_not_dodge_limits():
    u, real = User(), new_ip()
    codes = [requests.post(f"{API}/auth/login", json={"email": u.email, "password": "wrong"},
                           headers={"X-Forwarded-For": f"1.2.3.{i}, {real}"}).status_code for i in range(12)]
    assert codes[-1] == 429


def test_parallel_registration_creates_one_account(database):
    email = f"{uuid.uuid4().hex[:8]}@example.com"
    body = {"name": "A", "email": email, "password": PASSWORD}
    with ThreadPoolExecutor(8) as pool:
        codes = sorted(pool.map(lambda _: requests.post(f"{API}/auth/register", json=body, headers={"X-Forwarded-For": new_ip()}).status_code, range(8)))
    assert codes == [200] + [400] * 7
    assert database.users.count_documents({"email": email}) == 1


def test_short_and_overlong_passwords_rejected():
    for password in ("short", "x" * 73, "é" * 40):
        r = requests.post(f"{API}/auth/register", json={"name": "A", "email": f"{uuid.uuid4().hex}@example.com", "password": password}, headers={"X-Forwarded-For": new_ip()})
        assert r.status_code == 422


def test_password_reset(emails):
    u = User()
    assert u.call("POST", "/auth/forgot-password", json={"email": u.email}).json() == {"ok": True}
    html = last_email(emails)["html"]
    token = re.search(r"token=([\w-]+)", html).group(1)
    assert "https://app.example/reset-password#token=" in html
    body = {"token": token, "password": "New-pass-123"}
    assert u.call("POST", "/auth/reset-password", json=body).status_code == 200
    assert u.call("GET", "/auth/me").status_code == 401  # old session ended
    assert u.call("POST", "/auth/reset-password", json=body).status_code == 400  # single use
    assert u.call("POST", "/auth/login", json={"email": u.email, "password": PASSWORD}).status_code == 401
    assert u.call("POST", "/auth/login", json={"email": u.email, "password": "New-pass-123"}).status_code == 200


def test_password_reset_does_not_reveal_accounts(emails):
    r = requests.post(f"{API}/auth/forgot-password", json={"email": f"{uuid.uuid4().hex}@example.com"}, headers={"X-Forwarded-For": new_ip()})
    assert r.status_code == 200 and r.json() == {"ok": True} and not emails


# ---------- Other websites ----------
def test_other_sites_cannot_read_or_change_data():
    u = User()
    evil = {"Origin": "https://evil.example", "Cookie": f"access_token={u.token}", "Authorization": ""}
    assert "access-control-allow-origin" not in u.call("GET", "/auth/me", headers=evil).headers
    r = u.call("PUT", "/wedding/content", headers=evil, json={"section": "theme", "data": "blush"})
    assert r.status_code == 403
    for origin in (BASE, "https://app.example", "https://partner.example"):
        ok = {**evil, "Origin": origin}
        assert u.call("PUT", "/wedding/content", headers=ok, json={"section": "theme", "data": "blush"}).status_code == 200


def test_security_headers_and_no_docs():
    r = requests.get(f"{API}/")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    assert "default-src 'none'" in r.headers["content-security-policy"]
    assert "strict-transport-security" in r.headers
    for path in ("/docs", "/redoc", "/openapi.json", "/api/docs"):
        assert requests.get(BASE + path).status_code == 404


# ---------- One user's data stays theirs ----------
def test_users_cannot_reach_each_others_data(database):
    a, b = User(), User()
    slug = a.pay(database)
    rid = requests.post(f"{API}/public/wedding/{slug}/rsvp", json={"name": "Guest", "phone": "+911234567890", "attending": True}, headers={"X-Forwarded-For": new_ip()}).json()["id"]
    assert b.call("GET", "/wedding/rsvps").json() == []
    assert b.call("DELETE", f"/wedding/rsvps/{rid}").status_code == 404
    assert len(a.call("GET", "/wedding/rsvps").json()) == 1
    assert a.call("DELETE", f"/wedding/rsvps/{rid}").status_code == 200
    public = requests.get(f"{API}/public/wedding/{slug}").json()
    assert set(public) == {"slug", "content", "branding", "is_over"} and "notifications" not in public["content"]


@pytest.mark.parametrize("method,path", [
    ("GET", "/auth/me"), ("GET", "/wedding"), ("PUT", "/wedding/content"), ("POST", "/wedding/publish"),
    ("GET", "/wedding/rsvps"), ("DELETE", "/wedding/rsvps/x"), ("GET", "/wedding/stats"), ("POST", "/upload"),
    ("POST", "/payments/create-order"), ("POST", "/payments/verify"), ("DELETE", "/account"),
])
def test_private_routes_need_login(method, path):
    r = requests.request(method, API + path)
    assert r.status_code == 401


def test_user_cannot_delete_anothers_file(database):
    a, b = User(), User()
    a.pay(database), b.pay(database)
    url = a.call("POST", "/upload", files={"file": ("a.jpg", photo())}).json()["url"]
    assert b.save("gallery", [{"image": url}]).status_code == 200
    assert b.save("gallery", []).status_code == 200
    assert requests.get(BASE + url).status_code == 200


# ---------- Content ----------
def test_new_account_has_hero_and_one_wedding(database):
    u = User()
    with ThreadPoolExecutor(12) as pool:
        results = list(pool.map(lambda p: u.call("GET", p).status_code, ["/wedding", "/wedding/stats", "/wedding/rsvps"] * 4))
    assert set(results) == {200}
    assert database.weddings.count_documents({"owner_id": u.id}) == 1
    content = u.call("GET", "/wedding").json()["content"]
    assert content["hero"]["bride_name"]
    assert u.save("hero", content["hero"]).status_code == 200  # first step of paying


def test_wedding_saved_under_old_key_still_loads(database):
    u = User()
    slug = u.pay(database)
    database.weddings.update_one({"owner_id": u.id}, {"$set": {"content": {
        "ForeverBegins": {"bride_name": "Old"}, "gifts": {"message": "hi", "registry_link": "javascript:alert(1)"}, "junk": 1}}})
    content = requests.get(f"{API}/public/wedding/{slug}").json()["content"]
    assert content["hero"]["bride_name"] == "Old"
    assert content["gifts"] == {"message": "hi", "registry_link": "", "upi_qr_url": ""}
    assert "junk" not in content and "ForeverBegins" not in content


@pytest.mark.parametrize("section,data", [
    ("junk", {}), ("is_paid", True), ("hero.x", {}), ("$set", {}), ("theme", "hacked"), ("theme", {"$gt": ""}), ("theme", ["x"]),
    ("gifts", {"registry_link": "javascript:alert(1)"}), ("gifts", {"registry_link": "data:text/html,x"}),
    ("venue", {"map_embed_url": "https://evil.example/login"}),
    ("venue", {"map_embed_url": "https://www.google.com.evil.example/maps/embed"}),
    ("hero", {"$where": "1"}), ("hero", {"bride_name": {"a": 1}}), ("hero", []), ("story", "text"),
    ("hero", {"bride_name": "x" * 5001}), ("story", [{}] * 201),
])
def test_bad_content_rejected(section, data):
    assert User().save(section, data).status_code == 422


def test_friendly_link_handling():
    u = User()
    pasted = '<iframe src="https://www.google.com/maps/embed?pb=!1m18&amp;x=1" width="600"></iframe>'
    venue = u.save("venue", {"map_embed_url": pasted, "map_link": "maps.app.goo.gl/abc"}).json()["content"]["venue"]
    assert venue["map_embed_url"] == "https://www.google.com/maps/embed?pb=!1m18&x=1"
    assert venue["map_link"] == "https://maps.app.goo.gl/abc"
    old = "https://old-host.example/api/files/" + "a" * 24
    assert u.save("hero", {"background_image_url": old}).json()["content"]["hero"]["background_image_url"] == "/api/files/" + "a" * 24


def test_parallel_saves_do_not_overwrite_each_other():
    u = User()
    u.call("GET", "/wedding")
    jobs = {"story": [{"title": "s"}], "events": [{"name": "e"}], "schedule": [{"title": "c"}], "dress_code": [{"event_name": "d"}]}
    with ThreadPoolExecutor(4) as pool:
        assert set(pool.map(lambda kv: u.save(*kv).status_code, jobs.items())) == {200}
    content = u.call("GET", "/wedding").json()["content"]
    assert {k: content[k] for k in jobs} == jobs


# ---------- Request size ----------
def test_oversized_requests_rejected():
    u = User()
    assert u.save("hero", {"bride_name": "x" * 600_000}).status_code == 413
    chunks = (b"x" * 65536 for _ in range(20))
    r = u.call("PUT", "/wedding/content", data=chunks, headers={"Content-Type": "application/json"})
    assert r.status_code in (400, 413)


# ---------- Uploads ----------
def upload(user, data, name="a.jpg"):
    return user.call("POST", "/upload", files={"file": (name, data)})


def test_draft_photos_are_private_until_paid():
    owner, other = User(), User()
    r = upload(owner, photo())
    assert r.status_code == 200
    path = r.json()["url"].removeprefix("/api")
    mine = owner.call("GET", path)
    assert mine.status_code == 200 and mine.headers["cache-control"].startswith("private")
    assert other.call("GET", path).status_code == 404
    assert requests.get(API + path).status_code == 404
    owner.save("hero", {"bride_name": "Mira", "groom_name": "Dev"})
    owner.save("gallery", [{"image": r.json()["url"]}])
    order = owner.call("POST", "/payments/create-order").json()["order_id"]
    paid = owner.call("POST", "/payments/verify", json=verify_body(order)).json()
    assert paid["slug"].startswith("mira-dev-")
    guest = requests.get(API + path)
    assert guest.status_code == 200 and guest.headers["cache-control"].startswith("public")


def test_unpaid_draft_is_not_public(database):
    u = User()
    u.save("hero", {"bride_name": "Mira", "groom_name": "Dev"})
    assert u.call("POST", "/wedding/publish").status_code == 402
    assert u.call("GET", "/wedding").json()["slug"] is None


def test_drafts_cannot_hold_music_or_video():
    assert upload(User(), b"ID3" + b"0" * 2000, "a.mp3").status_code == 402
    assert upload(User(), b"\x00\x00\x00\x18ftypmp42" + b"0" * 2000, "a.mp4").status_code == 402


def test_draft_storage_limits(monkeypatch, database):
    import server
    u, paid = User(), User()
    paid.pay(database)
    size = len(photo())
    monkeypatch.setattr(server, "DRAFT_QUOTA_BYTES", size * 3)
    assert upload(u, photo()).status_code == 200
    while (r := upload(u, photo())).status_code == 200:
        pass
    assert r.status_code == 413
    monkeypatch.setattr(server, "ALL_DRAFTS_QUOTA_BYTES", 1)
    assert upload(User(), photo()).status_code == 503
    assert upload(paid, photo()).status_code == 200  # customers are not affected


@pytest.mark.parametrize("name,data", [
    ("x.html", b"<script>alert(1)</script>"),
    ("x.jpg", b"<html><script>alert(1)</script>"),
    ("x.svg", b"<svg xmlns='http://www.w3.org/2000/svg' onload='alert(1)'/>"),
    ("x.jpg", b"\xff\xd8\xff" + b"junk" * 50),
    ("empty.jpg", b""),
])
def test_dangerous_uploads_rejected(database, name, data):
    u = User()
    u.pay(database)
    assert u.call("POST", "/upload", files={"file": (name, data, "image/jpeg")}).status_code == 415


def test_oversized_upload_rejected(database):
    u = User()
    u.pay(database)
    big = b"\x00\x00\x00\x18ftypmp42" + b"0" * (26 * 1024 * 1024)
    assert u.call("POST", "/upload", files={"file": ("a.mp4", big)}).status_code == 413


def test_photo_location_removed_and_resized(database):
    u = User()
    u.pay(database)
    exif = Image.Exif()
    exif.get_ifd(0x8825)[2] = (12.0, 58.0, 17.0)  # GPS latitude
    exif[0x010F] = "SecretCamera"
    data = photo(size=(4000, 3000), exif=exif)
    assert b"SecretCamera" in data
    r = u.call("POST", "/upload", files={"file": ("a.jpg", data)})
    got = requests.get(BASE + r.json()["url"])
    img = Image.open(io.BytesIO(got.content))
    assert got.headers["content-type"] == "image/jpeg"
    assert max(img.size) == 2560 and not img.getexif() and b"SecretCamera" not in got.content


@pytest.mark.parametrize("fmt", ["PNG", "WEBP", "GIF"])
def test_other_photo_types(database, fmt):
    u = User()
    u.pay(database)
    r = u.call("POST", "/upload", files={"file": ("a", photo(fmt))})
    assert r.status_code == 200
    assert Image.open(io.BytesIO(requests.get(BASE + r.json()["url"]).content)).format == fmt


def test_video_ranges(database):
    u = User()
    u.pay(database)
    data = b"\x00\x00\x00\x18ftypmp42" + os.urandom(700_000)
    url = BASE + u.call("POST", "/upload", files={"file": ("a.mp4", data)}).json()["url"]
    size = len(data)
    assert requests.get(url).content == data
    for header, start, end in [("bytes=0-1", 0, 1), ("bytes=261000-523000", 261000, 523000), ("bytes=600000-", 600000, size - 1), ("bytes=-5", size - 5, size - 1)]:
        r = requests.get(url, headers={"Range": header})
        assert r.status_code == 206 and r.content == data[start:end + 1]
        assert r.headers["content-range"] == f"bytes {start}-{end}/{size}"
    assert requests.get(url, headers={"Range": f"bytes={size}-"}).status_code == 416


def test_old_html_upload_is_not_rendered(database):
    import gridfs
    oid = gridfs.GridFS(database).put(b"<script>alert(1)</script>", metadata={"content_type": "text/html"})
    r = requests.get(f"{API}/files/{oid}")
    assert r.headers["content-type"] == "application/octet-stream"
    assert r.headers["content-disposition"] == "attachment"


def test_removed_photo_is_deleted(database):
    u = User()
    u.pay(database)
    url = u.call("POST", "/upload", files={"file": ("a.jpg", photo())}).json()["url"]
    u.save("gallery", [{"image": url}])
    u.save("story", [{"image": url}])
    u.save("gallery", [])
    assert requests.get(BASE + url).status_code == 200  # still used by the story
    u.save("story", [])
    assert requests.get(BASE + url).status_code == 404


# ---------- Payments ----------
def test_payment_unlocks_only_the_buyers_site(database):
    buyer, thief = User(), User()
    order = buyer.call("POST", "/payments/create-order").json()["order_id"]
    assert thief.call("POST", "/payments/verify", json=verify_body(order)).status_code == 400
    assert thief.call("GET", "/wedding").json()["is_paid"] is False
    r = buyer.call("POST", "/payments/verify", json=verify_body(order))
    assert r.status_code == 200 and r.json()["wedding"]["is_published"]
    assert r.json()["slug"].startswith("wedding-")
    again = buyer.call("POST", "/payments/verify", json=verify_body(order))
    assert again.json()["slug"] == r.json()["slug"]
    assert buyer.call("POST", "/payments/create-order").json() == {"already_paid": True}


def test_signed_but_unknown_order_rejected():
    assert User().call("POST", "/payments/verify", json=verify_body("order_other")).status_code == 400


def test_retry_reuses_order_and_recovers_lost_payment(orders):
    u = User()
    first = u.call("POST", "/payments/create-order").json()["order_id"]
    assert u.call("POST", "/payments/create-order").json()["order_id"] == first
    orders[first]["status"] = "paid"  # paid, but the browser closed before telling us
    assert u.call("POST", "/payments/create-order").json() == {"already_paid": True}
    assert u.call("GET", "/wedding").json()["is_published"] is True


def webhook(order, amount=149900, secret=b"fake-webhook-secret", event="payment.captured"):
    raw = json.dumps({"event": event, "payload": {"payment": {"entity": {"id": "pay_w", "order_id": order, "amount": amount}}}}).encode()
    signature = hmac.new(secret, raw, hashlib.sha256).hexdigest()
    return requests.post(f"{API}/payments/webhook", data=raw, headers={"X-Razorpay-Signature": signature}).status_code


def test_webhook():
    u = User()
    order = u.call("POST", "/payments/create-order").json()["order_id"]
    paid = lambda: u.call("GET", "/wedding").json()["is_paid"]
    assert webhook(order, secret=b"guess") == 400 and not paid()
    assert webhook(order, amount=100) == 200 and not paid()
    assert webhook(order, event="payment.failed") == 200 and not paid()
    assert webhook("order_unknown") == 200
    with ThreadPoolExecutor(5) as pool:
        assert set(pool.map(lambda _: webhook(order), range(5))) == {200}
    assert paid()


# ---------- RSVPs ----------
def rsvp(slug, ip=None, **changes):
    body = {"name": "Guest", "phone": "+91 98765-43210", "attending": True, "guests": 2, **changes}
    return requests.post(f"{API}/public/wedding/{slug}/rsvp", json=body, headers={"X-Forwarded-For": ip or new_ip()})


@pytest.mark.parametrize("changes", [
    {"guests": 21}, {"guests": -1}, {"name": ""}, {"name": "   "}, {"name": "x" * 101}, {"phone": "<script>"}, {"phone": "1" * 26},
])
def test_bad_rsvp_rejected(database, changes):
    assert rsvp(User().pay(database), **changes).status_code == 422


def test_rsvp_email_is_escaped(database, emails):
    u = User()
    slug = u.pay(database)
    u.save("hero", {"bride_name": "<b>A</b>", "groom_name": "B"})
    assert rsvp(slug, name="<a href='https://evil.example'>Click</a>\r\nBcc: x").status_code == 200
    mail = last_email(emails)
    assert mail["to"] == [u.email]
    assert "<a href" not in mail["html"] and "<b>A</b>" not in mail["html"]
    assert "\n" not in mail["subject"]


def test_rsvp_spam_limited_per_visitor(database):
    slug, ip = User().pay(database), new_ip()
    with ThreadPoolExecutor(8) as pool:
        codes = list(pool.map(lambda _: rsvp(slug, ip).status_code, range(35)))
    assert codes.count(200) == 30 and codes.count(429) == 5
    assert rsvp(slug).status_code == 200  # other guests are unaffected


def test_unpaid_site_takes_no_rsvps(database):
    slug = User().pay(database)
    database.weddings.update_one({"slug": slug}, {"$set": {"is_paid": False}})
    assert rsvp(slug).status_code == 404


def test_refreshing_does_not_inflate_visitors(database):
    u, ip = User(), new_ip()
    slug = u.pay(database)
    for _ in range(5):
        requests.get(f"{API}/public/wedding/{slug}", headers={"X-Forwarded-For": ip})
    assert u.call("GET", "/wedding/stats").json()["visitors"] == 1


# ---------- Deleting an account ----------
def test_delete_account_erases_everything(database):
    u = User()
    slug = u.pay(database)
    url = u.call("POST", "/upload", files={"file": ("a.jpg", photo())}).json()["url"]
    rsvp(slug)
    wid = u.call("GET", "/wedding").json()["id"]
    assert u.call("DELETE", "/account", json={"confirm": "DELETE", "password": "wrong"}).status_code == 403
    assert u.call("DELETE", "/account", json={"confirm": "DELETE", "password": PASSWORD}).status_code == 200
    assert database.users.count_documents({"user_id": u.id}) == 0
    assert database.weddings.count_documents({"owner_id": u.id}) == 0
    assert database.rsvps.count_documents({"wedding_id": wid}) == 0
    assert requests.get(BASE + url).status_code == 404
    assert u.call("GET", "/auth/me").status_code == 401


# ---------- Upgrade from the previous version ----------
def test_startup_migration(database, running_server):
    """Every invitation is kept, and orders already in progress stay payable."""
    import asyncio
    import pymongo
    import server
    name = database.name + "_mig"
    client = pymongo.MongoClient(os.environ["MONGO_URL"])
    old = client[name]
    old.weddings.create_index("owner_id", unique=True, name="owner_unique")
    old.weddings.insert_many([
        {"id": "w1", "owner_id": "q", "slug": None, "is_paid": False, "updated_at": "2026-01-02", "payment": {}},
        {"id": "w2", "owner_id": "o", "slug": "a-b", "is_paid": True, "updated_at": "2026-01-01", "payment": {"order_id": "o2", "status": "paid", "amount": 1499}},
        {"id": "w3", "owner_id": "p", "slug": None, "is_paid": False, "updated_at": "2026-01-01", "payment": {"order_id": "o3", "status": "created"}},
    ])

    async def migrate():
        real, server.db = server.db, pymongo.AsyncMongoClient(os.environ["MONGO_URL"])[name]
        try:
            await server.prepare_database()
            await server.db.weddings.insert_one({"id": "w4", "owner_id": "o", "updated_at": "2026-01-03", "is_paid": False})
            await server.prepare_database()  # a later start leaves a second invitation alone
            assert await server.db.weddings.count_documents({"owner_id": "o"}) == 2
            await server.db.weddings.delete_one({"id": "w4"})
        finally:
            server.db = real
    try:
        asyncio.run(migrate())
        assert {w["id"] for w in old.weddings.find()} == {"w1", "w2", "w3"}
        assert {(p["_id"], p["status"]) for p in old.payments.find()} == {("o2", "paid"), ("o3", "created")}
        assert "owner_unique" not in old.weddings.index_information()
    finally:
        client.drop_database(name)
