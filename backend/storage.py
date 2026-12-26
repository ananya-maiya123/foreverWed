"""Uploaded files in Cloudflare R2, or any other S3-compatible store.

The bucket stays private: visitors get short-lived signed links. The database keeps a
small record of each file (owner, size, type); only the bytes live in the bucket.
"""
import os
from typing import Optional
from urllib.parse import urlsplit

import boto3
from botocore.config import Config

SETTINGS = ("R2_ENDPOINT", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY")


class PhotoStore:
    def __init__(self, endpoint: str, bucket: str, key_id: str, secret: str):
        self.bucket = bucket
        self.client = boto3.client(
            "s3", endpoint_url=endpoint, aws_access_key_id=key_id, aws_secret_access_key=secret, region_name="auto",
            config=Config(
                signature_version="s3v4", s3={"addressing_style": "path"},
                connect_timeout=5, read_timeout=30, retries={"mode": "standard", "total_max_attempts": 3},
                # Newer checksum defaults are not supported by every S3-compatible store.
                request_checksum_calculation="when_required", response_checksum_validation="when_required",
            ),
        )

    # These three use the network and block: call them with asyncio.to_thread.
    def put(self, key: str, data: bytes, content_type: str, download: bool = False) -> None:
        extra = {"ContentDisposition": "attachment"} if download else {}
        self.client.put_object(Bucket=self.bucket, Key=key, Body=data, ContentType=content_type,
                               CacheControl="private, max-age=86400", **extra)

    def size(self, key: str) -> int:
        return self.client.head_object(Bucket=self.bucket, Key=key)["ContentLength"]

    def delete(self, key: str) -> None:
        self.client.delete_object(Bucket=self.bucket, Key=key)

    def link(self, key: str, seconds: int) -> str:
        """Signed locally, without a network call."""
        return self.client.generate_presigned_url("get_object", Params={"Bucket": self.bucket, "Key": key}, ExpiresIn=seconds)


def store_from_env() -> Optional[PhotoStore]:
    values = [os.environ.get(name, "").strip() for name in SETTINGS]
    if not any(values):
        return None
    missing = [name for name, value in zip(SETTINGS, values) if not value]
    if missing:
        raise RuntimeError(f"Photo storage is half set up. Missing: {', '.join(missing)}")
    endpoint = urlsplit(values[0])
    if endpoint.scheme != "https" or not endpoint.hostname:
        raise RuntimeError("R2_ENDPOINT must look like https://ACCOUNT_ID.r2.cloudflarestorage.com")
    # Cloudflare also shows this address with the bucket name on the end.
    return PhotoStore(f"https://{endpoint.netloc}", *values[1:])
