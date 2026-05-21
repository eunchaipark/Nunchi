from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone
from app.domains.user.models import User, GuardianCode
from app.domains.auth.models import GuardianAccess
import random
import string


class UserRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_guardian_code(self, elder_id: int) -> str:
        result = await self.db.execute(
            select(GuardianCode).where(GuardianCode.elder_id == elder_id)
        )
        existing = result.scalar_one_or_none()
        if existing:
            await self.db.delete(existing)

        # 8자리 랜덤 코드 생성
        code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))

        from datetime import timedelta
        expires_at = datetime.utcnow() + timedelta(hours=24)

        guardian_code = GuardianCode(
            elder_id=elder_id,
            code=code,
            expires_at=expires_at,
        )
        self.db.add(guardian_code)
        await self.db.flush()
        return code

    async def connect_guardian(self, guardian_id: int, code: str) -> bool:
        # 개인별 랜덤 코드 조회
        result = await self.db.execute(
            select(GuardianCode).where(GuardianCode.code == code)
        )
        guardian_code = result.scalar_one_or_none()

        if not guardian_code:
            return False

        # 만료되었으면 False반환
        if datetime.now(timezone.utc) > guardian_code.expires_at.replace(tzinfo=timezone.utc):
            return False

        # 연결되었는지 체크
        result = await self.db.execute(
            select(GuardianAccess)
            .where(GuardianAccess.guardian_id == guardian_id)
            .where(GuardianAccess.elder_id == guardian_code.elder_id)
        )
        existing = result.scalar_one_or_none()
        if existing:
            return True

        # 보호자 연결
        access = GuardianAccess(
            guardian_id=guardian_id,
            elder_id=guardian_code.elder_id,
            can_view_score=True,
            can_view_content=False,
        )
        self.db.add(access)
        await self.db.flush()
        return True

    async def get_my_elders(self, guardian_id: int) -> list[User]:
        result = await self.db.execute(
            select(User).join(
                GuardianAccess, GuardianAccess.elder_id == User.id
            ).where(GuardianAccess.guardian_id == guardian_id)
        )
        return list(result.scalars().all())

    async def get_my_guardians(self, elder_id: int) -> list[User]:
        result = await self.db.execute(
            select(User).join(
                GuardianAccess, GuardianAccess.guardian_id == User.id
            ).where(GuardianAccess.elder_id == elder_id)
        )
        return list(result.scalars().all())
