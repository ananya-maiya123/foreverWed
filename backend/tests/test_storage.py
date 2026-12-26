"""Uploads kept in S3-compatible storage, using a local stand-in for Cloudflare R2."""
import asyncio

import gridfs
import pytest
import requests
from botocore.exceptions import EndpointConnectionError
from moto.server import ThreadedMotoServer

import server
from storage import PhotoStore, store_from_env
from test_security import API, BASE, PASSWORD, User, photo


@pytest.fixture(scope="module")
def fake_r2():
    moto = ThreadedMotoServer(ip_address="127.0.0.1", port=0, verbose=False)
    moto.start()
    host, port = moto.get_host_and_port()
    store = PhotoStore(f"http://{host}:{port}", "photos", "test-id", "test-secret")
    store.client.create_bucket(Bucket="photos", CreateBucketConfiguration={"LocationConstraint": "auto"})
    yield store
    moto.stop()


@pytest.fixture
def store(fake_r2, monkeypatch):
    monkeypatch.setattr(server, "photo_store", fake_r2)
    return fake_r2


def keys(store):
    return {o["Key"] for o in store.client.list_objects_v2(Bucket="photos").get("Contents", [])}


def upload(user):
    return user.call("POST", "/upload", files={"file": ("a.jpg", photo())})


def run(coroutine):
    """Run on the server's own event loop, which owns the database connection."""
    return asyncio.run_coroutine_threadsafe(coroutine, server.client._loop).result(30)


def test_photo_lives_in_the_store_not_the_database(store, database):
    u = User()
    u.pay(database)
    r = upload(u).json()
    assert r["id"] in keys(store)
    assert database["fs.chunks"].count_documents({"files_id": r["id"]}) == 0
    link = requests.get(BASE + r["url"], allow_redirects=False)
    assert link.status_code == 302 and "Signature=" in link.headers["location"]
    assert "test-secret" not in link.headers["location"]
    shown = requests.get(BASE + r["url"])
    assert shown.status_code == 200 and shown.headers["content-type"] == "image/jpeg"
    part = requests.get(BASE + r["url"], headers={"Range": "bytes=0-9"})  # video on iPhones
    assert part.status_code == 206 and part.content == shown.content[:10]


def test_draft_links_go_only_to_the_owner(store):
    owner, other = User(), User()
    path = upload(owner).json()["url"].removeprefix("/api")
    mine = owner.call("GET", path, allow_redirects=False)
    assert mine.status_code == 302 and "X-Amz-Expires=600" in mine.headers["location"]
    assert mine.headers["cache-control"].startswith("private")
    assert other.call("GET", path, allow_redirects=False).status_code == 404
    assert requests.get(API + path, allow_redirects=False).status_code == 404


def test_removed_photo_leaves_the_store(store, database):
    u = User()
    u.pay(database)
    r = upload(u).json()
    u.save("gallery", [{"image": r["url"]}])
    u.save("gallery", [])
    assert r["id"] not in keys(store)
    assert requests.get(BASE + r["url"]).status_code == 404


def test_deletion_is_retried_when_the_store_is_down(store, database, monkeypatch):
    def down(*_):
        raise EndpointConnectionError(endpoint_url="x")
    u = User()
    u.pay(database)
    r = upload(u).json()
    u.save("gallery", [{"image": r["url"]}])
    with monkeypatch.context() as m:
        m.setattr(store, "delete", down)
        u.save("gallery", [])
    assert requests.get(BASE + r["url"], allow_redirects=False).status_code == 404  # hidden at once
    assert r["id"] in keys(store)
    run(server.tidy_photo_store(0))
    assert r["id"] not in keys(store)
    assert database["fs.files"].count_documents({"_id": r["id"]}) == 0


def test_failed_upload_leaves_nothing_behind(store, database, monkeypatch):
    def down(*_):
        raise EndpointConnectionError(endpoint_url="x")
    u = User()
    monkeypatch.setattr(store, "put", down)
    before = database["fs.files"].count_documents({})
    assert upload(u).status_code == 503
    assert database["fs.files"].count_documents({}) == before


def test_uploads_stop_before_storage_costs_money(store, monkeypatch):
    monkeypatch.setattr(server, "STORE_LIMIT_BYTES", 1)
    assert upload(User()).status_code == 503


def test_existing_files_move_and_old_links_still_work(store, database, monkeypatch):
    u = User()
    u.pay(database)
    with monkeypatch.context() as m:
        m.setattr(server, "photo_store", None)
        old = upload(u).json()
    before = requests.get(BASE + old["url"]).content
    page = gridfs.GridFS(database).put(b"<script>alert(1)</script>", metadata={"content_type": "text/html"})
    broken = gridfs.GridFS(database).put(b"x" * 300_000, metadata={"content_type": "image/png"})
    database["fs.chunks"].delete_one({"files_id": broken, "n": 1})
    run(server.tidy_photo_store(0))
    assert old["id"] in keys(store)
    assert database["fs.chunks"].count_documents({"files_id": {"$in": [old["id"], page]}}) == 0
    assert requests.get(BASE + old["url"]).content == before
    served = requests.get(f"{API}/files/{page}")
    assert served.headers["content-type"] == "application/octet-stream"
    assert served.headers["content-disposition"] == "attachment"
    assert database["fs.chunks"].count_documents({"files_id": broken}) == 1  # damaged: left alone
    run(server.tidy_photo_store(0))  # running again changes nothing
    assert requests.get(BASE + old["url"]).content == before
    database["fs.files"].delete_one({"_id": broken})
    database["fs.chunks"].delete_many({"files_id": broken})


def test_deleting_an_account_empties_its_storage(store, database):
    u = User()
    u.pay(database)
    file_id = upload(u).json()["id"]
    owner = database["fs.files"].find_one({"_id": file_id})["metadata"]["owner_id"]
    assert u.call("DELETE", "/account", json={"confirm": "DELETE", "password": PASSWORD}).status_code == 200
    assert file_id not in keys(store)
    assert database["fs.files"].count_documents({"metadata.owner_id": owner}) == 0


def test_settings(monkeypatch):
    names = ("R2_ENDPOINT", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY")
    for name in names:
        monkeypatch.delenv(name, raising=False)
    assert store_from_env() is None
    monkeypatch.setenv("R2_ENDPOINT", "https://abc.r2.cloudflarestorage.com/photos")
    with pytest.raises(RuntimeError, match="R2_BUCKET"):
        store_from_env()
    for name in names[1:]:
        monkeypatch.setenv(name, "photos")
    assert store_from_env().link("k", 60).startswith("https://abc.r2.cloudflarestorage.com/photos/k?")
    monkeypatch.setenv("R2_ENDPOINT", "http://abc.example")
    with pytest.raises(RuntimeError, match="https"):
        store_from_env()
