from fastapi import Request
from slowapi import Limiter


def get_client_identifier(request: Request) -> str:
    """
    Returns a rate-limiting key for the request.
    Uses authenticated user token slice if present, otherwise client IP
    (accounting for Render / Cloudflare reverse proxies).
    """
    # 1. Identify by Bearer token if present
    auth_header = request.headers.get("authorization") or request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        return f"auth:{auth_header[-32:]}"

    # 2. Identify by X-Forwarded-For (standard on Render)
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return f"ip:{forwarded.split(',')[0].strip()}"

    # 3. Identify by CF-Connecting-IP
    cf_ip = request.headers.get("cf-connecting-ip")
    if cf_ip:
        return f"ip:{cf_ip.strip()}"

    # 4. Fallback to client host
    if request.client and request.client.host:
        return f"ip:{request.client.host}"

    return "127.0.0.1"


limiter = Limiter(key_func=get_client_identifier)

