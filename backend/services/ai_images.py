import base64
import io
import logging
import re
import uuid
from pathlib import Path

import httpx
from PIL import Image

from services import cyberbara
from services.aihub import AIHubService

logger = logging.getLogger(__name__)

MEDIA_ROOT = Path(__file__).resolve().parent.parent / "uploads" / "images"

IMAGE_MODELS = ["gpt-image-2", "gemini-2.5-flash-image"]
DEFAULT_IMAGE_MODEL = "gpt-image-2"
DEFAULT_IMAGE_SIZE = "1536x1024"
MAX_WIDTH = 1600

# Appended to every prompt so the images fit the site and never contain garbled text
STYLE_SUFFIX = (
    " Professional, modern, clean corporate tech illustration style suitable for a B2B website hero image. "
    "Landscape composition. Do not include any text, letters, logos or watermarks."
)


def _name_from_prompt(prompt: str) -> str:
    words = re.sub(r"[^a-z0-9]+", "-", prompt.lower()).strip("-").split("-")
    return "-".join(words[:6])[:50] or "image"


async def _image_bytes(ref_url: str | None, b64: str | None) -> bytes:
    if b64:
        return base64.b64decode(b64)
    if ref_url:
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.get(ref_url)
            response.raise_for_status()
            return response.content
    raise RuntimeError("Image generation returned no image")


async def generate_image_file(prompt: str, model: str = DEFAULT_IMAGE_MODEL, size: str = DEFAULT_IMAGE_SIZE) -> Path:
    """Generate an image with AI and save it to the media library as WebP. Returns the saved file path."""
    if model in cyberbara.IMAGE_MODELS:
        return await cyberbara.generate_and_save("image", model, prompt.strip() + STYLE_SUFFIX)
    if model not in IMAGE_MODELS:
        raise ValueError(f"Unsupported image model: {model}")

    # Called directly instead of AIHubService.genimg: these models reject its `quality` parameter
    response = await AIHubService().client.images.generate(
        model=model, prompt=prompt.strip() + STYLE_SUFFIX, size=size, n=1
    )
    if not response.data:
        raise RuntimeError("Image generation returned empty result")
    raw = await _image_bytes(response.data[0].url, response.data[0].b64_json)

    image = Image.open(io.BytesIO(raw)).convert("RGB")
    if image.width > MAX_WIDTH:
        image = image.resize((MAX_WIDTH, round(image.height * MAX_WIDTH / image.width)), Image.LANCZOS)

    MEDIA_ROOT.mkdir(parents=True, exist_ok=True)
    destination = MEDIA_ROOT / f"ai-{_name_from_prompt(prompt)}-{uuid.uuid4().hex}.webp"
    image.save(destination, "WEBP", quality=85)
    logger.info("Generated AI image %s (%s)", destination.name, model)
    return destination
