"""ForeverBegins backend API tests"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")  # set by conftest.py
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@foreverbegins.com"
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]


# ---------- Fixtures ----------
@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_token(session):
    r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "token" in data
    return data["token"]


@pytest.fixture(scope="module")
def admin_client(session, admin_token):
    session.headers.update({"Authorization": f"Bearer {admin_token}"})
    return session


# ---------- Root / Health ----------
def test_root_api():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    data = r.json()
    assert data.get("price") == 1499


# ---------- Auth: register + me + login ----------
class TestAuth:
    def test_register_new_user_and_me(self):
        unique = uuid.uuid4().hex[:8]
        email = f"TEST_user_{unique}@example.com"
        payload = {"name": "Test User", "email": email, "password": "Pass@1234"}
        r = requests.post(f"{API}/auth/register", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data and "user" in data
        assert data["user"]["email"] == email.lower()
        token = data["token"]

        # /auth/me
        r2 = requests.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert r2.status_code == 200
        me = r2.json()
        assert me["email"] == email.lower()

    def test_register_duplicate_email(self):
        unique = uuid.uuid4().hex[:8]
        email = f"TEST_dup_{unique}@example.com"
        p = {"name": "Dup", "email": email, "password": "Pass@1234"}
        r1 = requests.post(f"{API}/auth/register", json=p)
        assert r1.status_code == 200
        r2 = requests.post(f"{API}/auth/register", json=p)
        assert r2.status_code == 400

    def test_admin_login(self, admin_token):
        assert isinstance(admin_token, str) and len(admin_token) > 20

    def test_login_invalid(self):
        r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrongpass"})
        assert r.status_code == 401

    def test_me_requires_auth(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401


# ---------- Wedding content CRUD ----------
class TestWeddingContent:
    def test_get_wedding_autocreated(self, admin_client):
        r = admin_client.get(f"{API}/wedding")
        assert r.status_code == 200
        data = r.json()
        assert "id" in data
        assert "content" in data
        assert "hero" in data["content"]
        assert data["is_paid"] in [False, True]

    def test_update_hero_section_persists(self, admin_client):
        new_hero = {
            "bride_name": "TestBride",
            "groom_name": "TestGroom",
            "wedding_date": "2026-12-01",
            "welcome_message": "TEST welcome",
            "background_image_url": "https://example.com/bg.jpg",
            "background_type": "image",
        }
        r = admin_client.put(f"{API}/wedding/content", json={"section": "hero", "data": new_hero})
        assert r.status_code == 200, r.text
        # GET to verify persistence
        r2 = admin_client.get(f"{API}/wedding")
        assert r2.status_code == 200
        hero = r2.json()["content"]["hero"]
        assert hero["bride_name"] == "TestBride"
        assert hero["groom_name"] == "TestGroom"
        assert hero["welcome_message"] == "TEST welcome"

    def test_update_events_array(self, admin_client):
        events = [{"title": "Sangeet", "date": "2026-11-29", "time": "19:00", "venue": "Hall A", "description": "TEST"}]
        r = admin_client.put(f"{API}/wedding/content", json={"section": "events", "data": events})
        assert r.status_code == 200
        r2 = admin_client.get(f"{API}/wedding")
        assert r2.json()["content"]["events"] == events

    def test_update_story_and_schedule(self, admin_client):
        story = [{"year": "2020", "title": "We met", "description": "TEST meet"}]
        r = admin_client.put(f"{API}/wedding/content", json={"section": "story", "data": story})
        assert r.status_code == 200
        schedule = [{"time": "10:00", "title": "Haldi", "description": "TEST"}]
        r2 = admin_client.put(f"{API}/wedding/content", json={"section": "schedule", "data": schedule})
        assert r2.status_code == 200
        verify = admin_client.get(f"{API}/wedding").json()["content"]
        assert verify["story"] == story
        assert verify["schedule"] == schedule


# ---------- File upload ----------
class TestUpload:
    def test_upload_and_serve(self, admin_token, database):
        # Uploads are for paid sites, so mark this one paid while testing
        user = database.users.find_one({"email": ADMIN_EMAIL})
        requests.get(f"{API}/wedding", headers={"Authorization": f"Bearer {admin_token}"})
        database.weddings.update_one({"owner_id": user["user_id"]}, {"$set": {"is_paid": True}})
        gif = b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
        files = {"file": ("test.gif", gif, "image/gif")}
        headers = {"Authorization": f"Bearer {admin_token}"}
        r = requests.post(f"{API}/upload", files=files, headers=headers)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "url" in data and "id" in data
        assert data["url"].startswith("/api/files/")

        # Fetch the file
        r2 = requests.get(f"{BASE_URL}{data['url']}")
        assert r2.status_code == 200
        assert r2.content == gif
        database.weddings.update_one({"owner_id": user["user_id"]}, {"$set": {"is_paid": False}})

    def test_upload_requires_auth(self):
        files = {"file": ("x.txt", b"x", "text/plain")}
        r = requests.post(f"{API}/upload", files=files)
        assert r.status_code == 401

    def test_invalid_file_id(self):
        r = requests.get(f"{API}/files/not-an-objectid")
        assert r.status_code == 400


# ---------- Payment ----------
class TestPayment:
    def test_create_order(self, admin_client):
        r = admin_client.post(f"{API}/payments/create-order")
        # If already paid from prior test, OK either way
        assert r.status_code == 200, r.text
        data = r.json()
        if data.get("already_paid"):
            pytest.skip("Wedding already paid in this DB - skipping order assertions")
        assert "order_id" in data
        assert data["amount"] == 149900
        assert data["currency"] == "INR"
        assert data["key_id"].startswith("rzp_test_")

    def test_verify_invalid_signature(self, admin_client):
        r = admin_client.post(
            f"{API}/payments/verify",
            json={
                "razorpay_order_id": "order_fake",
                "razorpay_payment_id": "pay_fake",
                "razorpay_signature": "0" * 64,
            },
        )
        assert r.status_code == 400


# ---------- Public site gating + RSVP ----------
class TestPublicAndRsvp:
    def test_public_unknown_slug_404(self):
        r = requests.get(f"{API}/public/wedding/does-not-exist-{uuid.uuid4().hex[:6]}")
        assert r.status_code == 404

    def test_seed_paid_wedding_and_public_access(self, admin_client):
        """Directly flip db.weddings via mongo to simulate paid+published wedding."""
        import pymongo
        mongo_url = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
        db_name = os.environ.get("DB_NAME", "test_database")
        mc = pymongo.MongoClient(mongo_url)
        db = mc[db_name]
        # Find admin user wedding
        user = db.users.find_one({"email": ADMIN_EMAIL})
        assert user
        slug = f"test-wedding-{uuid.uuid4().hex[:6]}"
        db.weddings.update_one(
            {"owner_id": user["user_id"]},
            {"$set": {"is_paid": True, "is_published": True, "slug": slug}},
        )

        # Public GET should now work
        r = requests.get(f"{API}/public/wedding/{slug}")
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["slug"] == slug
        assert "content" in data and "hero" in data["content"]

        # Save slug for next tests
        TestPublicAndRsvp._slug = slug

    def test_submit_rsvp(self, admin_client):
        slug = getattr(TestPublicAndRsvp, "_slug", None)
        assert slug, "Slug not set from previous test"
        payload = {"name": "TEST RSVP Guest", "phone": "+919999999999", "attending": True, "guests": 3}
        r = requests.post(f"{API}/public/wedding/{slug}/rsvp", json=payload)
        assert r.status_code == 200, r.text
        assert r.json().get("success") is True

        # Submit a declined rsvp
        r2 = requests.post(
            f"{API}/public/wedding/{slug}/rsvp",
            json={"name": "TEST No", "phone": "+910", "attending": False, "guests": 2},
        )
        assert r2.status_code == 200

    def test_owner_can_list_rsvps_and_stats(self, admin_client):
        r = admin_client.get(f"{API}/wedding/rsvps")
        assert r.status_code == 200
        rsvps = r.json()
        assert any(rs["name"] == "TEST RSVP Guest" for rs in rsvps)

        # Stats
        r2 = admin_client.get(f"{API}/wedding/stats")
        assert r2.status_code == 200
        stats = r2.json()
        assert stats["total_rsvps"] >= 2
        assert stats["confirmed_guests"] >= 3
        assert stats["visitors"] >= 1  # public_wedding GET incremented
