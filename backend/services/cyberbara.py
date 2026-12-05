"""CyberBara API client (https://cyberbara.com/docs/api-reference): async image/video generation tasks."""
import asyncio
import io
import logging
import os
from pathlib import Path
from typing import Any, Optional

import httpx
from PIL import Image

logger = logging.getLogger(__name__)

UPLOADS_ROOT = Path(__file__).resolve().parent.parent / "uploads"
IMAGES_DIR = UPLOADS_ROOT / "images"
VIDEOS_DIR = UPLOADS_ROOT / "videos"

# Credits per generation at the options below, from /credits/quote on 2026-10-28
IMAGE_MODELS = {
    "nano-banana-2": 8,
    "z-image": 1,
    "nano-banana-2-lite": 3,
    "seedream-5-lite": 6,
    "nano-banana-pro": 18,
}
VIDEO_MODELS = {
    "veo-3.1-fast": 20,
    "seedance-1-lite": 25,
    "kling-2.6": 55,
}
DEFAULT_IMAGE_MODEL = "nano-banana-2"
DEFAULT_VIDEO_MODEL = "veo-3.1-fast"
VIDEO_DURATION_SECONDS = 5
MAX_IMAGE_WIDTH = 1600

FINAL_STATUSES = {"success", "failed", "canceled"}


class CyberbaraError(Exception):
    pass


def _config() -> tuple[str, str]:
    api_key = os.environ.get("CYBERBARA_API_KEY")
    if not api_key:
        raise CyberbaraError("CyberBara is not configured. Set CYBERBARA_API_KEY in backend/.env.")
    return os.environ.get("CYBERBARA_BASE_URL", "https://cyberbara.com/api/v1").rstrip("/"), api_key


async def _request(method: str, path: str, **kwargs) -> dict:
    base_url, api_key = _config()
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.request(method, f"{base_url}{path}", headers={"Authorization": f"Bearer {api_key}"}, **kwargs)
    try:
        body = response.json()
    except ValueError:
        raise CyberbaraError(f"CyberBara returned {response.status_code}: {response.text[:200]}")
    if response.status_code >= 400 or "error" in body:
        error = body.get("error") or {}
        raise CyberbaraError(error.get("message") or f"CyberBara returned {response.status_code}")
    return body.get("data") or {}


async def get_balance() -> int:
    return int((await _request("GET", "/credits/balance")).get("remaining_credits") or 0)


async def create_task(kind: str, model: str, prompt: str, image_url: Optional[str] = None) -> dict:
    """Start an image or video generation. `image_url` (public URL) switches to image-to-image / image-to-video."""
    if kind == "image":
        if model not in IMAGE_MODELS:
            raise CyberbaraError(f"Unsupported image model: {model}")
        options: dict[str, Any] = {"aspect_ratio": "16:9"}
        scene = "image-to-image" if image_url else "text-to-image"
    elif kind == "video":
        if model not in VIDEO_MODELS:
            raise CyberbaraError(f"Unsupported video model: {model}")
        options = {"aspect_ratio": "16:9", "duration": VIDEO_DURATION_SECONDS, "resolution": "720p"}
        scene = "image-to-video" if image_url else "text-to-video"
    else:
        raise CyberbaraError(f"Unknown media kind: {kind}")
    if image_url:
        options["image_input"] = [image_url]

    payload = {"model": model, "prompt": prompt, "scene": scene, "options": options}
    data = await _request("POST", f"/{kind}s/generations", json=payload)
    task = data.get("task") or data
    if not task.get("task_id"):
        raise CyberbaraError("CyberBara did not return a task id")
    logger.info("CyberBara %s task %s started (%s, %s credits)", kind, task["task_id"], model, (task.get("credits") or {}).get("cost"))
    return task


async def get_task(task_id: str) -> dict:
    data = await _request("GET", f"/tasks/{task_id}")
    task = data.get("task") or data
    # Creating a task returns `task_id`; querying one returns `id`
    task.setdefault("task_id", task.get("id") or task_id)
    return task


def output_url(task: dict, kind: str) -> Optional[str]:
    items = (task.get("output") or {}).get(f"{kind}s") or []
    first = items[0] if items else None
    return first.get("url") if isinstance(first, dict) else first


def error_message(task: dict) -> str:
    error = task.get("error") or {}
    return error.get("message") or f"Generation {task.get('status')}"


def local_file(task_id: str, kind: str) -> Path:
    """Deterministic file name, so polling the same finished task never downloads twice."""
    safe_id = "".join(c for c in task_id if c.isalnum() or c in "-_")
    return IMAGES_DIR / f"ai-{safe_id}.webp" if kind == "image" else VIDEOS_DIR / f"ai-{safe_id}.mp4"


async def save_output(task: dict, kind: str) -> Path:
    """Download a finished task's first output into uploads/ (images converted to WebP)."""
    destination = local_file(task["task_id"], kind)
    if destination.exists():
        return destination
    url = output_url(task, kind)
    if not url:
        raise CyberbaraError("Task finished without an output file")

    async with httpx.AsyncClient(timeout=180, follow_redirects=True) as client:
        response = await client.get(url)
        response.raise_for_status()
    destination.parent.mkdir(parents=True, exist_ok=True)
    if kind == "image":
        image = Image.open(io.BytesIO(response.content)).convert("RGB")
        if image.width > MAX_IMAGE_WIDTH:
            image = image.resize((MAX_IMAGE_WIDTH, round(image.height * MAX_IMAGE_WIDTH / image.width)), Image.LANCZOS)
        image.save(destination, "WEBP", quality=85)
    else:
        destination.write_bytes(response.content)
    logger.info("Saved CyberBara %s output to %s", kind, destination.name)
    return destination


async def generate_and_save(kind: str, model: str, prompt: str, image_url: Optional[str] = None, timeout: int = 600) -> Path:
    """Create a task and wait for it (for background jobs such as the auto blog)."""
    task = await create_task(kind, model, prompt, image_url)
    elapsed = 0
    while task.get("status") not in FINAL_STATUSES:
        if elapsed >= timeout:
            raise CyberbaraError(f"Task {task['task_id']} did not finish within {timeout}s")
        await asyncio.sleep(5)
        elapsed += 5
        task = await get_task(task["task_id"])
    if task["status"] != "success":
        raise CyberbaraError(error_message(task))
    return await save_output(task, kind)
