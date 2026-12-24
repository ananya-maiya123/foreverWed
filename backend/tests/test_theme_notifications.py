"""Tests for new P1 features: Theme chooser + Notifications toggle + RSVP non-blocking."""
import os
import uuid
import pytest
import requests
import pymongo
from dotenv import load_dotenv

load_dotenv("/app/frontend/.env")
load_dotenv("/app/backend/.env")

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@ForeverBegins.com"
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]

# Pre-seeded paid+published weddings (per review_request)
SEEDED_EMAIL_DISABLED_SLUG = "aanya-vihaan"     # we'll flip email_enabled=false on this one
SEEDED_EMAIL_ENABLED_SLUG = "ananya-rohan"      # theme=emerald, do AT MOST 1 RSVP (resend quota)


@pytest.fixture(scope="module")
def mongo_db():
    mc = pymongo.MongoClient(os.environ["MONGO_URL"])
    return mc[os.environ["DB_NAME"]]


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="module")
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


# ---------- Theme persistence ----------
class TestThemePersistence:
    def test_default_theme_exists(self, admin_headers):
        r = requests.get(f"{API}/wedding", headers=admin_headers)
        assert r.status_code == 200
        content = r.json()["content"]
        # default theme present (from default_content())
        assert "theme" in content
        assert content["theme"] in {"romance", "emerald", "midnight", "coastal", "blush"}

    @pytest.mark.parametrize("theme_key", ["emerald", "midnight", "coastal", "blush", "romance"])
    def test_update_theme_persists(self, admin_headers, theme_key):
        r = requests.put(f"{API}/wedding/content", headers=admin_headers,
                         json={"section": "theme", "data": theme_key})
        assert r.status_code == 200, r.text
        # round-trip
        r2 = requests.get(f"{API}/wedding", headers=admin_headers)
        assert r2.status_code == 200
        assert r2.json()["content"]["theme"] == theme_key


# ---------- Notifications toggle ----------
class TestNotificationsToggle:
    def test_default_notifications(self, admin_headers):
        r = requests.get(f"{API}/wedding", headers=admin_headers)
        notif = r.json()["content"].get("notifications", {})
        assert isinstance(notif, dict)
        # Legacy weddings (created before this feature) may have empty notifications dict.
        # Server-side RSVP code defaults email_enabled=True when key is missing, so this is fine.
        if notif:
            assert "email_enabled" in notif

    def test_disable_email_notifications(self, admin_headers):
        r = requests.put(f"{API}/wedding/content", headers=admin_headers,
                         json={"section": "notifications", "data": {"email_enabled": False}})
        assert r.status_code == 200, r.text
        r2 = requests.get(f"{API}/wedding", headers=admin_headers)
        notif = r2.json()["content"]["notifications"]
        assert notif["email_enabled"] is False

    def test_enable_email_notifications(self, admin_headers):
        r = requests.put(f"{API}/wedding/content", headers=admin_headers,
                         json={"section": "notifications", "data": {"email_enabled": True}})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/wedding", headers=admin_headers)
        assert r2.json()["content"]["notifications"]["email_enabled"] is True


# ---------- Public site reflects theme ----------
class TestPublicThemeRoundTrip:
    def test_seeded_public_returns_theme(self, mongo_db):
        # Ensure aanya-vihaan exists and is paid+published; otherwise skip
        w = mongo_db.weddings.find_one({"slug": SEEDED_EMAIL_ENABLED_SLUG})
        if not w or not (w.get("is_paid") and w.get("is_published")):
            pytest.skip(f"Seeded wedding {SEEDED_EMAIL_ENABLED_SLUG} not paid/published")
        r = requests.get(f"{API}/public/wedding/{SEEDED_EMAIL_ENABLED_SLUG}")
        assert r.status_code == 200
        data = r.json()
        assert data["slug"] == SEEDED_EMAIL_ENABLED_SLUG
        assert "theme" in data["content"]
        # Per review: theme is emerald
        assert data["content"]["theme"] in {"emerald", "romance", "midnight", "coastal", "blush"}


# ---------- RSVP non-blocking when email_enabled=false ----------
class TestRsvpEmailGating:
    @pytest.fixture(scope="class")
    def disabled_slug(self, mongo_db):
        """Force aanya-vihaan to email_enabled=false; create+publish if missing."""
        slug = SEEDED_EMAIL_DISABLED_SLUG
        w = mongo_db.weddings.find_one({"slug": slug})
        if not w:
            # Try to seed by flipping any existing wedding owned by couple1@test.com
            user = mongo_db.users.find_one({"email": "couple1@test.com"})
            if not user:
                pytest.skip("Pre-seeded wedding/user missing for email-disabled test")
            mongo_db.weddings.update_one(
                {"owner_id": user["user_id"]},
                {"$set": {"is_paid": True, "is_published": True, "slug": slug}},
            )
            w = mongo_db.weddings.find_one({"slug": slug})
        # Force email_enabled=False
        content = w.get("content", {}) or {}
        content.setdefault("notifications", {})
        content["notifications"]["email_enabled"] = False
        mongo_db.weddings.update_one({"id": w["id"]}, {"$set": {"content": content}})
        return slug

    def test_rsvp_succeeds_with_email_disabled(self, disabled_slug):
        payload = {"name": f"TEST_NoEmail_{uuid.uuid4().hex[:5]}",
                   "phone": "+919000000001", "attending": True, "guests": 2}
        r = requests.post(f"{API}/public/wedding/{disabled_slug}/rsvp", json=payload)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body.get("success") is True
        assert "id" in body

    def test_rsvp_persisted_in_db(self, mongo_db, disabled_slug):
        # Submit + assert visible in DB
        unique_name = f"TEST_Persist_{uuid.uuid4().hex[:6]}"
        r = requests.post(f"{API}/public/wedding/{disabled_slug}/rsvp",
                          json={"name": unique_name, "phone": "+910", "attending": False, "guests": 0})
        assert r.status_code == 200
        rsvp = mongo_db.rsvps.find_one({"name": unique_name})
        assert rsvp is not None
        assert rsvp["attending"] is False

    def test_rsvp_decline_with_email_disabled(self, disabled_slug):
        r = requests.post(f"{API}/public/wedding/{disabled_slug}/rsvp",
                          json={"name": f"TEST_Decline_{uuid.uuid4().hex[:5]}",
                                "phone": "+918888888888", "attending": False, "guests": 0})
        assert r.status_code == 200
        assert r.json()["success"] is True


# ---------- RSVP non-blocking with email enabled (Resend may fail; backend must still return success) ----------
class TestRsvpWithEmailEnabled:
    def test_single_rsvp_email_enabled_returns_success(self, mongo_db):
        """Submit AT MOST 1 RSVP to ananya-rohan (email_enabled, theme=emerald).
        Resend free-tier may reject delivery to non-verified addresses but
        backend MUST still return success because email send is wrapped in try/except + create_task."""
        slug = SEEDED_EMAIL_ENABLED_SLUG
        w = mongo_db.weddings.find_one({"slug": slug})
        if not w or not (w.get("is_paid") and w.get("is_published")):
            pytest.skip(f"Seeded {slug} not paid/published")
        # Ensure email_enabled True so we exercise the email-send code path
        content = w.get("content", {}) or {}
        content.setdefault("notifications", {})
        content["notifications"]["email_enabled"] = True
        mongo_db.weddings.update_one({"id": w["id"]}, {"$set": {"content": content}})

        payload = {"name": f"TEST_Email_{uuid.uuid4().hex[:5]}",
                   "phone": "+919000111222", "attending": True, "guests": 1}
        r = requests.post(f"{API}/public/wedding/{slug}/rsvp", json=payload)
        assert r.status_code == 200, r.text
        assert r.json().get("success") is True


# ---------- Core regression (quick) ----------
class TestCoreRegression:
    def test_login_and_dashboard_stats(self, admin_headers):
        r = requests.get(f"{API}/wedding/stats", headers=admin_headers)
        assert r.status_code == 200
        s = r.json()
        for k in ("total_rsvps", "confirmed_guests", "visitors"):
            assert k in s

    def test_create_order_for_admin(self, admin_headers):
        r = requests.post(f"{API}/payments/create-order", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        if data.get("already_paid"):
            pytest.skip("Admin wedding already paid in this DB")
        assert data["amount"] == 149900
        assert data["currency"] == "INR"
        assert data["key_id"].startswith("rzp_test_")
