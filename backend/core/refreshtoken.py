import secrets
import hashlib

def create_refresh_token():
    refresh_token = secrets.token_urlsafe(64)
    return refresh_token

def hash_refresh_token(token):
    return hashlib.sha256(token.encode()).hexdigest()