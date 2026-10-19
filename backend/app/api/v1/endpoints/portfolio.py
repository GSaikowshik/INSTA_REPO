"""
Compatibility alias module for /portfolio (singular).
Delegates all operations to app.api.v1.endpoints.portfolios to maintain
100% backward compatibility with existing clients and frontends.
"""
from typing import Any
from fastapi import APIRouter

from app.api.v1.endpoints.portfolios import (
    generate_dynamic_portfolio,
    get_my_portfolio,
    save_portfolio_theme,
    upload_portfolio_media,
    upload_portfolio_photo,
)

router = APIRouter()

router.add_api_route("/upload-photo", upload_portfolio_photo, methods=["POST"], response_model=Any)
router.add_api_route("/upload-media", upload_portfolio_media, methods=["POST"], response_model=Any)
router.add_api_route("/save-theme", save_portfolio_theme, methods=["POST"], response_model=Any)
router.add_api_route("/generate", generate_dynamic_portfolio, methods=["POST"], response_model=Any)
router.add_api_route("", get_my_portfolio, methods=["GET"], response_model=Any)
router.add_api_route("/", get_my_portfolio, methods=["GET"], response_model=Any)
