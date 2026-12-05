import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.about_us import AboutUs

logger = logging.getLogger(__name__)


class AboutUsService:
    """Service layer for AboutUs operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any]) -> Optional[AboutUs]:
        """Create a new about_us entry"""
        try:
            obj = AboutUs(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created about_us entry with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating about_us entry: {str(e)}")
            raise

    async def get_by_id(self, obj_id: int) -> Optional[AboutUs]:
        """Get about_us entry by ID"""
        try:
            query = select(AboutUs).where(AboutUs.id == obj_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching about_us {obj_id}: {str(e)}")
            raise

    async def get_by_section_key(self, section_key: str) -> Optional[AboutUs]:
        """Get about_us entry by section_key"""
        try:
            query = select(AboutUs).where(AboutUs.section_key == section_key)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching about_us by section_key {section_key}: {str(e)}")
            raise

    async def get_all_sections(self) -> List[AboutUs]:
        """Get all about_us sections"""
        try:
            query = select(AboutUs).order_by(AboutUs.section_key)
            result = await self.db.execute(query)
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching all about_us sections: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any]) -> Optional[AboutUs]:
        """Update about_us entry"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"AboutUs {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key):
                    setattr(obj, key, value)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated about_us {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating about_us {obj_id}: {str(e)}")
            raise

    async def update_by_section_key(self, section_key: str, update_data: Dict[str, Any]) -> Optional[AboutUs]:
        """Update about_us entry by section_key"""
        try:
            obj = await self.get_by_section_key(section_key)
            if not obj:
                # Create if doesn't exist
                update_data['section_key'] = section_key
                return await self.create(update_data)
            for key, value in update_data.items():
                if hasattr(obj, key) and key != 'section_key':
                    setattr(obj, key, value)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated about_us section {section_key}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating about_us section {section_key}: {str(e)}")
            raise

    async def delete(self, obj_id: int) -> bool:
        """Delete about_us entry"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"AboutUs {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted about_us {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting about_us {obj_id}: {str(e)}")
            raise