"""Runs the API on a random local port with a throwaway database.

Razorpay, Resend and Google sign-in are replaced with fakes, so tests never
touch a live site, send email or create real orders.
"""
import os
import socket
import sys
import threading
import time
import uuid
from pathlib import Path

import pymongo
import pytest

MONGO_URL = os.environ.get("TEST_MONGO_URL", "mongodb://127.0.0.1:27017")
DB_NAME = f"fw_test_{uuid.uuid4().hex[:10]}"

with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    PORT = sock.getsockname()[1]
BASE_URL = f"http://127.0.0.1:{PORT}"

os.environ.update({
    "MONGO_URL": MONGO_URL,
    "DB_NAME": DB_NAME,
    "JWT_SECRET": "test-only-" + "x" * 40,
    "ADMIN_EMAIL": "admin@ForeverBegins.com",
    "ADMIN_PASSWORD": "Test-only-passw0rd",
    "RAZORPAY_KEY_ID": "rzp_test_fake",
    "RAZORPAY_KEY_SECRET": "fake-key-secret",
    "RAZORPAY_WEBHOOK_SECRET": "fake-webhook-secret",
    "RESEND_API_KEY": "fake-resend-key",
    "PUBLIC_APP_URL": "https://app.example",
    "CORS_ORIGINS": "*,https://partner.example",
    "TRUSTED_PROXY_HOPS": "1",
    "WEDDING_PRICE_INR": "1499",
    "LAUNCH_LAST_DAY": "2999-12-31",  # so these tests do not depend on the date
    "FREE_PLAN_OPEN": "true",  # existing free sites must keep working; off by default
    "REACT_APP_BACKEND_URL": BASE_URL,
})
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import resend  # noqa: E402
import uvicorn  # noqa: E402
import server as app_module  # noqa: E402

sent_emails = []
razorpay_orders = {}


def _fake_create(data, **_):
    order_id = "order_" + uuid.uuid4().hex[:14]
    razorpay_orders[order_id] = {"id": order_id, "status": "created", **data}
    return razorpay_orders[order_id]


app_module.razor_client.order.create = _fake_create
app_module.razor_client.order.fetch = lambda order_id, **_: razorpay_orders[order_id]
resend.Emails.send = lambda message: sent_emails.append(message)


def _seed_sample_sites():
    """The two published sites that test_theme_notifications.py expects."""
    db = pymongo.MongoClient(MONGO_URL)[DB_NAME]
    for n, slug in enumerate(["aanya-vihaan", "ananya-rohan"], 1):
        db.users.insert_one({"user_id": f"seed{n}", "email": f"couple{n}@test.com", "token_version": 0})
        db.weddings.insert_one({"id": f"seed-w{n}", "owner_id": f"seed{n}", "slug": slug, "is_paid": True, "is_published": True,
                                "content": {"theme": "emerald"}, "payment": {}})


@pytest.fixture(scope="session", autouse=True)
def running_server():
    config = uvicorn.Config(app_module.app, host="127.0.0.1", port=PORT, log_level="warning", proxy_headers=False)
    instance = uvicorn.Server(config)
    thread = threading.Thread(target=instance.run, daemon=True)
    thread.start()
    deadline = time.time() + 20
    while not instance.started:
        assert thread.is_alive() and time.time() < deadline, "server did not start"
        time.sleep(0.05)
    _seed_sample_sites()
    yield
    instance.should_exit = True
    thread.join(10)
    pymongo.MongoClient(MONGO_URL).drop_database(DB_NAME)


@pytest.fixture(scope="session")
def database():
    return pymongo.MongoClient(MONGO_URL)[DB_NAME]


@pytest.fixture
def emails():
    sent_emails.clear()
    return sent_emails


@pytest.fixture
def orders():
    return razorpay_orders
