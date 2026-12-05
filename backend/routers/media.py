import os
import uuid
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, Request, UploadFile, status
from pydantic import BaseModel

from services.ai_images import DEFAULT_IMAGE_MODEL, IMAGE_MODELS, generate_image_file

router = APIRouter(prefix="/api/v1/media", tags=["media"])

MEDIA_ROOT = Path(__file__).resolve().parent.parent / "uploads" / "images"
MEDIA_ROOT.mkdir(parents=True, exist_ok=True)
MAX_FILE_SIZE = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}


class MediaItem(BaseModel):
    name: str
    url: str
    size: int
    created_at: str


class MediaListResponse(BaseModel):
    items: list[MediaItem]


class MediaUploadResponse(BaseModel):
    item: MediaItem


class MediaGenerateRequest(BaseModel):
    prompt: str
    model: str = DEFAULT_IMAGE_MODEL


def _build_public_url(request: Request, filename: str) -> str:
    return f"/uploads/images/{filename}"


def _sanitize_filename(original_name: str) -> str:
    base_name = Path(original_name or "image").stem
    safe_base = "".join(char if char.isalnum() or char in {"-", "_"} else "-" for char in base_name).strip("-_")
    return safe_base[:60] or "image"


def _validate_extension(filename: str) -> str:
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Allowed: jpg, jpeg, png, webp, gif, svg",
        )
    return ext


@router.get("/images", response_model=MediaListResponse)
async def list_images(request: Request):
    items: list[MediaItem] = []
    for file_path in MEDIA_ROOT.iterdir():
        if not file_path.is_file() or file_path.suffix.lower() not in ALLOWED_EXTENSIONS:
            continue

        stat = file_path.stat()
        items.append(
            MediaItem(
                name=file_path.name,
                url=_build_public_url(request, file_path.name),
                size=stat.st_size,
                created_at=datetime.fromtimestamp(stat.st_mtime).isoformat(),
            )
        )

    items.sort(key=lambda item: item.created_at, reverse=True)
    return MediaListResponse(items=items)


@router.post("/images", response_model=MediaUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_image(request: Request, file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing filename")

    ext = _validate_extension(file.filename)
    content = await file.read()

    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File is too large. Max 10MB")

    filename = f"{_sanitize_filename(file.filename)}-{uuid.uuid4().hex}{ext}"
    destination = MEDIA_ROOT / filename

    try:
        with destination.open("wb") as output:
            output.write(content)
    except OSError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to save file: {exc}") from exc

    stat = destination.stat()
    return MediaUploadResponse(
        item=MediaItem(
            name=filename,
            url=_build_public_url(request, filename),
            size=stat.st_size,
            created_at=datetime.fromtimestamp(stat.st_mtime).isoformat(),
        )
    )


@router.get("/images/generate/models")
async def list_image_models():
    return {"models": IMAGE_MODELS, "default": DEFAULT_IMAGE_MODEL}


@router.post("/images/generate", response_model=MediaUploadResponse, status_code=status.HTTP_201_CREATED)
async def generate_image(request: Request, body: MediaGenerateRequest):
    """Generate an image with AI and save it to the media library"""
    if not body.prompt.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Prompt is required")
    try:
        destination = await generate_image_file(body.prompt, body.model)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Image generation failed: {exc}") from exc

    stat = destination.stat()
    return MediaUploadResponse(
        item=MediaItem(
            name=destination.name,
            url=_build_public_url(request, destination.name),
            size=stat.st_size,
            created_at=datetime.fromtimestamp(stat.st_mtime).isoformat(),
        )
    )


@router.delete("/images/{filename}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_image(filename: str):
    safe_name = os.path.basename(filename)
    if safe_name != filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid filename")

    file_path = MEDIA_ROOT / safe_name
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")

    try:
        file_path.unlink()
    except OSError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to delete file: {exc}") from exc


# ---------- Videos (uploaded or AI-generated, stored in uploads/videos) ----------
VIDEO_ROOT = MEDIA_ROOT.parent / "videos"
VIDEO_ROOT.mkdir(parents=True, exist_ok=True)
MAX_VIDEO_SIZE = 100 * 1024 * 1024
VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov"}


def _video_item(file_path: Path) -> MediaItem:
    stat = file_path.stat()
    return MediaItem(
        name=file_path.name,
        url=f"/uploads/videos/{file_path.name}",
        size=stat.st_size,
        created_at=datetime.fromtimestamp(stat.st_mtime).isoformat(),
    )


@router.get("/videos", response_model=MediaListResponse)
async def list_videos():
    items = [_video_item(p) for p in VIDEO_ROOT.iterdir() if p.is_file() and p.suffix.lower() in VIDEO_EXTENSIONS]
    items.sort(key=lambda item: item.created_at, reverse=True)
    return MediaListResponse(items=items)


@router.post("/videos", response_model=MediaUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_video(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing filename")
    ext = Path(file.filename).suffix.lower()
    if ext not in VIDEO_EXTENSIONS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type. Allowed: mp4, webm, mov")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty")
    if len(content) > MAX_VIDEO_SIZE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File is too large. Max 100MB")

    destination = VIDEO_ROOT / f"{_sanitize_filename(file.filename)}-{uuid.uuid4().hex}{ext}"
    try:
        destination.write_bytes(content)
    except OSError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to save file: {exc}") from exc
    return MediaUploadResponse(item=_video_item(destination))


@router.delete("/videos/{filename}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_video(filename: str):
    safe_name = os.path.basename(filename)
    if safe_name != filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid filename")

    file_path = VIDEO_ROOT / safe_name
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Video not found")

    try:
        file_path.unlink()
    except OSError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to delete file: {exc}") from exc
