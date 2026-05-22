import random
import string
from datetime import datetime, timedelta

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.domains.user.models import User, EmailVerification


class AuthRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user_by_email(self, email: str) -> User | None:
        result = await self.db.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()

    async def create_user(self, email: str, password_hash: str, name: str) -> User:
        user = User(
            email=email,
            password_hash=password_hash,
            name=name,
        )
        self.db.add(user)
        await self.db.flush()
        return user

    async def update_pin(self, user_id: int, pin_hash: str) -> None:
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if user:
            user.pin_hash = pin_hash
            user.has_pin = True
            await self.db.flush()

    async def delete_user(self, user_id: int) -> None:
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if user:
            await self.db.delete(user)
            await self.db.flush()

    async def update_password(self, user_id: int, new_password: str) -> None:
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if user:
            user.password_hash = new_password
            await self.db.flush()

    async def create_verification_code(self, email: str) -> str:
        # 기존 코드 삭제
        result = await self.db.execute(
            select(EmailVerification).where(EmailVerification.email == email)
        )
        existing = result.scalar_one_or_none()
        if existing:
            await self.db.delete(existing)
            await self.db.flush()

        # 6자리 숫자 코드 생성
        code = ''.join(random.choices(string.digits, k=6))
        expires_at = datetime.utcnow() + timedelta(minutes=5)

        verification = EmailVerification(
            email=email,
            code=code,
            expires_at=expires_at,
            verified=False,
        )
        self.db.add(verification)
        await self.db.flush()
        return code

    async def verify_code(self, email: str, code: str) -> bool:
        result = await self.db.execute(
            select(EmailVerification)
            .where(EmailVerification.email == email)
            .where(EmailVerification.code == code)
            .where(EmailVerification.verified == False)
        )
        verification = result.scalar_one_or_none()

        if not verification:
            return False
        if datetime.utcnow() > verification.expires_at:
            return False

        verification.verified = True
        await self.db.flush()
        return True

    async def is_email_verified(self, email: str) -> bool:
        result = await self.db.execute(
            select(EmailVerification)
            .where(EmailVerification.email == email)
            .where(EmailVerification.verified == True)
        )
        return result.scalar_one_or_none() is not None