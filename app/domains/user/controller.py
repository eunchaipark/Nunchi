from fastapi import APIRouter, Depends, HTTPException
from fastapi.params import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.domains.auth.schemas import GuardianCodeResponse, GuardianConnectRequest, GuardianListResponse
from app.domains.user.models import User
from app.domains.user.repository import UserRepository

router = APIRouter(prefix="/user", tags=["user"])


@router.post("/guardian/code", response_model=GuardianCodeResponse)
async def create_guardian_code(
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = UserRepository(db)
    code = await repo.create_guardian_code(current_user.id)
    return GuardianCodeResponse(code=code)


@router.post("/guardian/connect")
async def connect_guardian(
        data: GuardianConnectRequest,
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = UserRepository(db)
    success = await repo.connect_guardian(current_user.id, data.code)
    if not success:
        raise HTTPException(status_code=400, detail="유효하지 않은 코드예요")
    return {"message": "보호자 연결이 완료됐어요"}


@router.get("/guardian/elders", response_model=list[GuardianListResponse])
async def get_my_elders(
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = UserRepository(db)
    elders = await repo.get_my_elders(current_user.id)
    return elders


@router.get("/guardian/guardians", response_model=list[GuardianListResponse])
async def get_my_guardians(
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
):
    repo = UserRepository(db)
    guardians = await repo.get_my_guardians(current_user.id)
    return guardians
