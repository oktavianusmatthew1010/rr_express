import json
import logging
from typing import List, Optional, Union, Any

from datetime import datetime

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.about_us import AboutUsService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/about_us", tags=["about_us"])


# ---------- Pydantic Schemas ----------
class AboutUsData(BaseModel):
    """Entity data schema (for create/update)"""
    section_key: str
    title: Optional[str] = None
    content: Optional[str] = None
    data: Optional[Any] = None
    image_url: Optional[str] = None
    updated_at: Optional[datetime] = None


class AboutUsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    section_key: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    data: Optional[Any] = None
    image_url: Optional[str] = None
    updated_at: Optional[datetime] = None


class AboutUsResponse(BaseModel):
    """Entity response schema"""
    id: int
    section_key: str
    title: Optional[str] = None
    content: Optional[str] = None
    data: Optional[Any] = None
    image_url: Optional[str] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AboutUsListResponse(BaseModel):
    """List response schema"""
    items: List[AboutUsResponse]
    total: int
    skip: int
    limit: int


# ---------- Routes ----------
@router.get("", response_model=AboutUsListResponse)
async def query_about_us(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query about_us entries with filtering, sorting, and pagination"""
    logger.debug(f"Querying about_us: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = AboutUsService(db)
    try:
        # For about_us, we'll return all sections since it's a small dataset
        items = await service.get_all_sections()
        return {
            "items": items,
            "total": len(items),
            "skip": 0,
            "limit": len(items),
        }
    except Exception as e:
        logger.error(f"Error querying about_us: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=AboutUsResponse)
async def get_about_us(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Get a specific about_us entry by ID"""
    logger.debug(f"Getting about_us {id}")

    service = AboutUsService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"AboutUs with id {id} not found")
            raise HTTPException(status_code=404, detail="AboutUs entry not found")

        logger.info(f"AboutUs {id} retrieved successfully")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting about_us {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/section/{section_key}", response_model=AboutUsResponse)
async def get_about_us_by_section(
    section_key: str,
    db: AsyncSession = Depends(get_db),
):
    """Get a specific about_us entry by section_key"""
    logger.debug(f"Getting about_us section {section_key}")

    service = AboutUsService(db)
    try:
        result = await service.get_by_section_key(section_key)
        if not result:
            logger.warning(f"AboutUs section {section_key} not found")
            raise HTTPException(status_code=404, detail="AboutUs section not found")

        logger.info(f"AboutUs section {section_key} retrieved successfully")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting about_us section {section_key}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=AboutUsResponse)
async def create_about_us(
    data: AboutUsData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new about_us entry"""
    logger.debug(f"Creating about_us entry with data: {data}")

    service = AboutUsService(db)
    try:
        # Check if section_key already exists
        existing = await service.get_by_section_key(data.section_key)
        if existing:
            raise HTTPException(status_code=400, detail=f"Section key '{data.section_key}' already exists")

        result = await service.create(data.model_dump())
        logger.info(f"AboutUs entry created successfully with id: {result.id}")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating about_us entry: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.put("/{id}", response_model=AboutUsResponse)
async def update_about_us(
    id: int,
    data: AboutUsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing about_us entry"""
    logger.debug(f"Updating about_us {id} with data: {data}")

    service = AboutUsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"AboutUs with id {id} not found for update")
            raise HTTPException(status_code=404, detail="AboutUs entry not found")

        logger.info(f"AboutUs {id} updated successfully")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating about_us {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.put("/section/{section_key}", response_model=AboutUsResponse)
async def update_about_us_by_section(
    section_key: str,
    data: AboutUsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing about_us entry by section_key (creates if doesn't exist)"""
    logger.debug(f"Updating about_us section {section_key} with data: {data}")

    service = AboutUsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None and k != 'section_key'}
        result = await service.update_by_section_key(section_key, update_dict)
        logger.info(f"AboutUs section {section_key} updated successfully")
        return result
    except Exception as e:
        logger.error(f"Error updating about_us section {section_key}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/{id}")
async def delete_about_us(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete an about_us entry"""
    logger.debug(f"Deleting about_us {id}")

    service = AboutUsService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"AboutUs with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="AboutUs entry not found")

        logger.info(f"AboutUs {id} deleted successfully")
        return {"message": "AboutUs entry deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting about_us {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")