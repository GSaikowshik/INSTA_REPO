import base64
import logging
import os
import random
import uuid
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.portfolio import PortfolioModel
from app.models.profile import Profile, default_parsed_data
from app.models.user import User
from app.schemas.portfolio import (
    PortfolioGenerateRequest,
    PortfolioResponse,
    PortfolioSaveRequest,
    SaveThemeRequest,
)

logger = logging.getLogger(__name__)

router = APIRouter()

UPLOAD_DIR = os.path.abspath(os.path.join(os.getcwd(), "uploads"))

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


def get_random_theme() -> Dict[str, Any]:
    themes = [
        {
            "name": "Acid Brutalism",
            "bg": "bg-lime-400",
            "card": "bg-white border-4 border-black shadow-[8px_8px_0px_rgba(0,0,0,1)] rounded-none",
            "font": "font-mono text-black",
        },
        {
            "name": "Ghost Slate",
            "bg": "bg-slate-50",
            "card": "bg-white border border-slate-200 shadow-sm rounded-xl",
            "font": "font-sans text-slate-900",
        },
        {
            "name": "Cyber Neon",
            "bg": "bg-zinc-950",
            "card": "bg-zinc-900 border border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.3)] rounded-lg",
            "font": "font-mono text-cyan-300",
        },
        {
            "name": "Nordic Frost",
            "bg": "bg-slate-900",
            "card": "bg-slate-800 border border-cyan-700/50 shadow-md rounded-2xl",
            "font": "font-sans text-slate-100",
        },
        {
            "name": "Amber Terminal",
            "bg": "bg-black",
            "card": "bg-amber-950/40 border border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.2)] rounded-md",
            "font": "font-mono text-amber-400",
        },
        {
            "name": "Swiss Editorial",
            "bg": "bg-red-50",
            "card": "bg-white border-b-4 border-red-600 rounded-none",
            "font": "font-serif text-slate-950",
        },
        {
            "name": "Monochrome Matrix",
            "bg": "bg-black",
            "card": "bg-zinc-900 border border-white rounded-none",
            "font": "font-mono text-white",
        },
        {
            "name": "Emerald Zen",
            "bg": "bg-emerald-950",
            "card": "bg-emerald-900/60 border border-emerald-500/40 rounded-3xl",
            "font": "font-sans text-emerald-100",
        },
        {
            "name": "Retro Arcade",
            "bg": "bg-purple-950",
            "card": "bg-indigo-900 border-2 border-yellow-400 shadow-[4px_4px_0px_0px_rgba(250,204,21,1)] rounded-lg",
            "font": "font-mono text-yellow-300",
        },
        {
            "name": "Industrial Steel",
            "bg": "bg-zinc-900",
            "card": "bg-zinc-800 border-2 border-zinc-500 rounded-sm",
            "font": "font-sans text-zinc-100",
        },
    ]

    bg_colors = [
        "bg-slate-900",
        "bg-zinc-950",
        "bg-gray-900",
        "bg-slate-50",
        "bg-neutral-900",
        "bg-stone-900",
        "bg-indigo-950",
        "bg-violet-950",
        "bg-teal-950",
        "bg-blue-950",
    ]
    card_styles = [
        "bg-white border border-gray-200 shadow-md rounded-lg",
        "bg-slate-800 border border-slate-700 shadow-xl rounded-2xl",
        "bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none",
        "bg-zinc-900 border border-emerald-500/30 rounded-xl",
        "bg-stone-900 border border-amber-500/40 rounded-lg",
        "bg-white border-b-2 border-blue-600 rounded-sm",
        "bg-slate-900/80 border border-purple-500/30 rounded-3xl",
    ]
    fonts = [
        "font-sans text-slate-100",
        "font-mono text-emerald-400",
        "font-serif text-slate-900",
        "font-sans text-zinc-200",
        "font-mono text-amber-300",
    ]

    for i in range(1, 91):
        themes.append(
            {
                "name": f"Theme Permutation #{i}",
                "bg": random.choice(bg_colors),
                "card": random.choice(card_styles),
                "font": random.choice(fonts),
            }
        )

    return random.choice(themes)


# ==============================================================================
# Dynamic Portfolio Generation & Theme / Avatar Operations
# ==============================================================================


@router.post("/upload-photo")
async def upload_portfolio_photo(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Uploads candidate portfolio photo, validates file size (max 5MB),
    writes local file to UPLOAD_DIR, and persists a resilient Data URL in PostgreSQL profile.
    """
    content_type = (file.content_type or "").lower()
    ext = ALLOWED_IMAGE_TYPES.get(content_type)

    if not ext:
        filename = file.filename or ""
        file_ext = "." + filename.split(".")[-1].lower() if "." in filename else ""
        if file_ext in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
            ext = file_ext
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported image format. Please upload a JPEG, PNG, WEBP, or animated GIF.",
            )

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )

    # Enforce 10MB maximum file size limit for GIFs and high-res media
    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image size exceeds maximum allowed limit of 10MB.",
        )

    # 1. Save local copy for static serving if disk is persistent
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    filename = f"photo_{uuid.uuid4().hex[:12]}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    try:
        with open(file_path, "wb") as buffer:
            buffer.write(file_bytes)
    except Exception as io_err:
        logger.warning(f"Failed to write local avatar file to {file_path}: {io_err}")

    # 2. Build persistent Data URL so avatars survive ephemeral container restarts on Render
    mime_type_str = content_type if content_type in ALLOWED_IMAGE_TYPES else f"image/{ext.lstrip('.')}"
    if ext == ".jpg":
        mime_type_str = "image/jpeg"
    elif ext == ".gif":
        mime_type_str = "image/gif"
    b64_str = base64.b64encode(file_bytes).decode("utf-8")
    persistent_photo_url = f"data:{mime_type_str};base64,{b64_str}"

    # 3. Synchronize with user profile in PostgreSQL
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    if not profile:
        profile = Profile(user_id=current_user.id, parsed_data=default_parsed_data())
        db.add(profile)

    parsed = dict(profile.parsed_data or {})
    personal_info = dict(parsed.get("personal_info") or {})
    personal_info["photo_url"] = persistent_photo_url
    parsed["personal_info"] = personal_info
    profile.parsed_data = parsed
    await db.commit()
    await db.refresh(profile)

    return {
        "photo_url": persistent_photo_url,
        "photoUrl": persistent_photo_url,
        "local_path": f"/uploads/{filename}",
        "message": "Portfolio photo uploaded successfully.",
    }


@router.post("/upload-media")
async def upload_portfolio_media(
    file: UploadFile = File(...),
    section: Optional[str] = Form(None),
    item_index: Optional[int] = Form(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Uploads preview images or animated GIFs for Projects, Certifications,
    Leadership activities, or Work Experience cards.
    """
    content_type = (file.content_type or "").lower()
    ext = ALLOWED_IMAGE_TYPES.get(content_type)

    if not ext:
        filename = file.filename or ""
        file_ext = "." + filename.split(".")[-1].lower() if "." in filename else ""
        if file_ext in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
            ext = file_ext
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported media format. Please upload JPEG, PNG, WEBP, or animated GIF.",
            )

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    # Up to 10MB for rich animated demo GIFs and screenshots
    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds maximum allowed limit of 10MB.",
        )

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    clean_section = (section or "media").replace("/", "_")
    filename = f"{clean_section}_{uuid.uuid4().hex[:12]}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    try:
        with open(file_path, "wb") as buffer:
            buffer.write(file_bytes)
    except Exception as io_err:
        logger.warning(f"Failed to write local media file to {file_path}: {io_err}")

    mime_type_str = content_type if content_type in ALLOWED_IMAGE_TYPES else f"image/{ext.lstrip('.')}"
    if ext == ".jpg":
        mime_type_str = "image/jpeg"
    elif ext == ".gif":
        mime_type_str = "image/gif"
    b64_str = base64.b64encode(file_bytes).decode("utf-8")
    persistent_media_url = f"data:{mime_type_str};base64,{b64_str}"

    return {
        "url": persistent_media_url,
        "photo_url": persistent_media_url,
        "photoUrl": persistent_media_url,
        "local_path": f"/uploads/{filename}",
        "filename": filename,
        "content_type": mime_type_str,
        "section": section,
        "item_index": item_index,
        "message": f"Successfully uploaded media for {section or 'portfolio'}.",
    }


@router.post("/save-theme")
async def save_portfolio_theme(
    body: SaveThemeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Saves candidate's selected favorite theme configuration into PostgreSQL parsed_data.saved_theme.
    """
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    if not profile:
        profile = Profile(
            user_id=current_user.id, parsed_data={"saved_theme": body.theme}
        )
        db.add(profile)
    else:
        parsed = dict(profile.parsed_data or {})
        parsed["saved_theme"] = body.theme
        profile.parsed_data = parsed

    await db.commit()
    await db.refresh(profile)

    return {
        "message": "Favorite theme saved successfully to PostgreSQL profile.",
        "saved_theme": body.theme,
    }


@router.post("/generate")
async def generate_dynamic_portfolio(
    body: Optional[PortfolioGenerateRequest] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Extracts master profile data from PostgreSQL and applies theme matrix logic.
    Returns: { theme: { layout, palette, fontFamily, heroStyle, preset }, data: { ...allPostgresData } }
    """
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalar_one_or_none()
    resume_data = profile.parsed_data if profile and profile.parsed_data else {}

    layouts = ["bento", "editorial", "terminal", "split-pane", "brutalist"]
    palettes = ["slate", "zinc", "amber-dark", "emerald-light", "nord", "monochrome"]
    fonts = ["sans", "mono", "serif"]
    hero_styles = ["centered", "split-avatar", "minimal-text"]

    req = body or PortfolioGenerateRequest()

    chosen_layout = req.archetype if req.archetype in layouts else random.choice(layouts)
    chosen_palette = req.palette if req.palette in palettes else random.choice(palettes)
    chosen_font = req.fontFamily if req.fontFamily in fonts else random.choice(fonts)
    chosen_hero = req.heroStyle if req.heroStyle in hero_styles else random.choice(hero_styles)

    theme_preset = get_random_theme()

    personal_info = resume_data.get("personal_info") or {
        "full_name": "",
        "title": "",
        "email": "",
        "phone": "",
        "location": "",
        "summary": "",
        "photo_url": "",
        "github_url": "",
        "linkedin_url": "",
        "website_url": "",
    }

    experiences = resume_data.get("experiences") or resume_data.get("experience") or []
    education = resume_data.get("education") or []
    skills = resume_data.get("skills") or []
    projects = resume_data.get("projects") or []
    certifications = resume_data.get("certifications") or []
    achievements = resume_data.get("achievements") or []
    leadership = resume_data.get("leadership") or resume_data.get("leadership_activities") or []
    additional_info = resume_data.get("additional_info") or resume_data.get("additionalInfo") or []
    summary = resume_data.get("summary") or personal_info.get("summary") or ""

    return {
        "theme": {
            "layout": chosen_layout,
            "palette": chosen_palette,
            "fontFamily": chosen_font,
            "heroStyle": chosen_hero,
            "preset": theme_preset,
        },
        "data": {
            "personal_info": personal_info,
            "summary": summary,
            "experiences": experiences,
            "education": education,
            "skills": skills,
            "projects": projects,
            "certifications": certifications,
            "achievements": achievements,
            "leadership": leadership,
            "additional_info": additional_info,
            "additionalInfo": additional_info,
        },
    }


@router.get("/me")
async def get_my_portfolio(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Returns the live dynamic portfolio generated from authenticated user's profile.
    """
    return await generate_dynamic_portfolio(body=None, current_user=current_user, db=db)


# ==============================================================================
# Saved Portfolios Database CRUD Operations
# ==============================================================================


@router.post("", response_model=PortfolioResponse)
@router.post("/", response_model=PortfolioResponse)
async def save_or_update_portfolio(
    payload: PortfolioSaveRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Saves a new portfolio or updates an existing portfolio if payload.id is provided.
    """
    if payload.id:
        result = await db.execute(
            select(PortfolioModel).where(
                PortfolioModel.id == payload.id,
                PortfolioModel.user_id == current_user.id,
            )
        )
        existing = result.scalar_one_or_none()
        if existing:
            existing.title = payload.title or existing.title
            existing.theme_config = payload.theme_config or existing.theme_config
            if payload.content is not None:
                existing.content = payload.content
            await db.commit()
            await db.refresh(existing)
            return existing

    new_portfolio = PortfolioModel(
        id=payload.id or uuid.uuid4(),
        user_id=current_user.id,
        title=payload.title or "Untitled Portfolio",
        theme_config=payload.theme_config or {},
        content=payload.content or {},
    )
    db.add(new_portfolio)
    await db.commit()
    await db.refresh(new_portfolio)
    return new_portfolio


@router.get("", response_model=List[PortfolioResponse])
@router.get("/", response_model=List[PortfolioResponse])
async def list_portfolios(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Returns a list of all saved portfolios for the current_user, ordered by updated_at descending.
    """
    result = await db.execute(
        select(PortfolioModel)
        .where(PortfolioModel.user_id == current_user.id)
        .order_by(desc(PortfolioModel.updated_at))
    )
    return result.scalars().all()


@router.get("/{portfolio_id}", response_model=PortfolioResponse)
async def get_portfolio(
    portfolio_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieves a single saved portfolio configuration by ID.
    """
    result = await db.execute(
        select(PortfolioModel).where(
            PortfolioModel.id == portfolio_id, PortfolioModel.user_id == current_user.id
        )
    )
    portfolio = result.scalar_one_or_none()
    if not portfolio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Portfolio not found."
        )
    return portfolio


@router.delete("/{portfolio_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_portfolio(
    portfolio_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Deletes a saved portfolio by ID.
    """
    result = await db.execute(
        select(PortfolioModel).where(
            PortfolioModel.id == portfolio_id, PortfolioModel.user_id == current_user.id
        )
    )
    portfolio = result.scalar_one_or_none()
    if not portfolio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Portfolio not found."
        )
    await db.delete(portfolio)
    await db.commit()
    return None
