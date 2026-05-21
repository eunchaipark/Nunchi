from datetime import date
from fastapi import APIRouter, Depends
from fastapi.params import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.domains.emotion.repository import EmotionRepository
from app.domains.emotion.schemas import EmotionReportResponse, RiskResponse, RecentDayResponse, WeeklySummaryResponse, \
    EmotionRangeResponse
from app.domains.emotion.service import EmotionService
from app.domains.user.models import User

router = APIRouter(prefix="/emotion", tags=["emotion"])


@router.get("/{user_id}/daily")
async def get_daily(
        user_id: int,
        target_date: date,
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = EmotionRepository(db)
    service = EmotionService(repo)
    result = await service.get_daily(user_id, target_date)
    if not result:
        return None  # 404 대신 null 반환
    return result


@router.get("/{user_id}/risk", response_model=RiskResponse)
async def get_risk(
        user_id: int,
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = EmotionRepository(db)
    service = EmotionService(repo)
    return await service.get_risk(user_id)


@router.get("/{user_id}/range", response_model=list[EmotionRangeResponse])
async def get_range(
        user_id: int,
        start_date: date,
        end_date: date,
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = EmotionRepository(db)
    service = EmotionService(repo)
    return await service.get_range(user_id, start_date, end_date)

@router.get("/{user_id}/recent", response_model=RecentDayResponse | None)
async def get_recent_day(
        user_id: int,
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = EmotionRepository(db)
    service = EmotionService(repo)
    result =  await service.get_recent_day(user_id)
    if not result:
        return None
    return result


@router.get("/{user_id}/weekly-summary", response_model=WeeklySummaryResponse | None)
async def get_weekly_summary(
        user_id: int,
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = EmotionRepository(db)
    service = EmotionService(repo)
    result =  await service.get_weekly_summary(user_id)
    if not result:
        return None
    return result