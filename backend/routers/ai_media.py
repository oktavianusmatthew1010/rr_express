import logging
from typing import Literal, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services import cyberbara
from services.ai_images import STYLE_SUFFIX

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/ai_media", tags=["ai_media"])

SITE_URL = "https://rrexpress.com"


# ---------- Pydantic Schemas ----------
class AiMediaTaskRequest(BaseModel):
    kind: Literal["image", "video"]
    prompt: str
    model: Optional[str] = None
    # Existing image to animate (video) or edit (image); site-relative /uploads/... paths are allowed
    image_url: Optional[str] = None


class AiMediaTaskResponse(BaseModel):
    task_id: str
    kind: str
    status: str
    url: Optional[str] = None
    name: Optional[str] = None
    error: Optional[str] = None
    credits_cost: Optional[int] = None


def _public_url(url: Optional[str]) -> Optional[str]:
    if not url:
        return None
    return f"{SITE_URL}{url}" if url.startswith("/") else url


# ---------- Routes ----------
@router.get("/models")
async def list_models():
    """Available CyberBara models with their credit cost, plus the current balance"""
    try:
        balance = await cyberbara.get_balance()
    except cyberbara.CyberbaraError as e:
        logger.warning(f"CyberBara balance check failed: {e}")
        balance = None
    return {
        "image_models": [{"model": m, "credits": c} for m, c in cyberbara.IMAGE_MODELS.items()],
        "video_models": [{"model": m, "credits": c} for m, c in cyberbara.VIDEO_MODELS.items()],
        "default_image_model": cyberbara.DEFAULT_IMAGE_MODEL,
        "default_video_model": cyberbara.DEFAULT_VIDEO_MODEL,
        "video_duration_seconds": cyberbara.VIDEO_DURATION_SECONDS,
        "balance": balance,
    }


@router.post("/tasks", response_model=AiMediaTaskResponse, status_code=201)
async def create_task(request: AiMediaTaskRequest):
    """Start an image or video generation; poll GET /tasks/{task_id} for the result"""
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt is required")
    default = cyberbara.DEFAULT_IMAGE_MODEL if request.kind == "image" else cyberbara.DEFAULT_VIDEO_MODEL
    prompt = request.prompt.strip() + (STYLE_SUFFIX if request.kind == "image" else " Smooth, professional corporate style. No text overlays.")
    try:
        task = await cyberbara.create_task(request.kind, request.model or default, prompt, _public_url(request.image_url))
    except cyberbara.CyberbaraError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return AiMediaTaskResponse(
        task_id=task["task_id"],
        kind=request.kind,
        status=task.get("status") or "pending",
        credits_cost=(task.get("credits") or {}).get("cost"),
    )


@router.get("/tasks/{task_id}", response_model=AiMediaTaskResponse)
async def get_task(task_id: str):
    """Task status; when finished, the output is saved under /uploads and its URL returned"""
    try:
        task = await cyberbara.get_task(task_id)
        kind = "video" if task.get("media_type") == "video" else "image"
        status = task.get("status") or "pending"
        if status == "success":
            path = await cyberbara.save_output(task, kind)
            return AiMediaTaskResponse(
                task_id=task_id, kind=kind, status=status, name=path.name, url=f"/uploads/{path.parent.name}/{path.name}"
            )
        error = cyberbara.error_message(task) if status in cyberbara.FINAL_STATUSES else None
        return AiMediaTaskResponse(task_id=task_id, kind=kind, status=status, error=error)
    except cyberbara.CyberbaraError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error checking AI media task {task_id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=502, detail=f"Failed to fetch result: {str(e)}")
