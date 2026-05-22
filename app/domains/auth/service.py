import smtplib
from datetime import datetime, timezone, timedelta
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from fastapi import HTTPException
from jose import jwt
from passlib.context import CryptContext

from app.config.settings import settings
from app.core.security import create_pin_token
from app.domains.auth.repository import AuthRepository
from app.domains.auth.schemas import LocalRegisterRequest, LocalLoginRequest, UserResponse, TokenResponse, \
    PinSetRequest, DeleteAccountRequest, ChangePasswordRequest, PinVerifyRequest
from app.domains.user.models import User, UserPlan

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class AuthService:
    def __init__(self, repo: AuthRepository):
        self.repo = repo

    @staticmethod
    def hash_password(password: str) -> str:
        return pwd_context.hash(password)

    @staticmethod
    def verify_password(plain: str, hashed: str) -> bool:
        return pwd_context.verify(plain, hashed)

    @staticmethod
    def _create_token(user_id: int) -> str:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
        payload = {
            "sub": str(user_id),
            "exp": expire,
        }
        return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)

    @staticmethod
    def _send_email(to_email: str, code: str) -> bool:
        try:
            msg = MIMEMultipart()
            msg["From"] = settings.GMAIL_USER
            msg["To"] = to_email
            msg["Subject"] = "[눈치] 이메일 인증번호"
            body = f"""
안녕하세요!

눈치 서비스 이메일 인증번호입니다.

인증번호: {code}

5분 내에 입력해주세요.

눈치 서비스
            """
            msg.attach(MIMEText(body, "plain"))
            with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
                server.login(settings.GMAIL_USER, settings.GMAIL_APP_PASSWORD)
                server.sendmail(settings.GMAIL_USER, to_email, msg.as_string())
            return True
        except Exception as e:
            print(f"이메일 발송 실패: {e}")
            return False

    async def check_email(self, email: str) -> dict:
        existing = await self.repo.get_user_by_email(email)
        if existing:
            return {"available": False, "message": "이미 사용 중인 이메일이에요"}
        return {"available": True, "message": "사용 가능한 이메일이에요"}

    async def send_verification_code(self, email: str) -> dict:
        existing = await self.repo.get_user_by_email(email)
        if existing:
            raise HTTPException(status_code=400, detail="이미 사용 중인 이메일이에요")
        code = await self.repo.create_verification_code(email)
        success = self._send_email(email, code)
        if not success:
            raise HTTPException(status_code=500, detail="이메일 발송에 실패했어요")
        return {"message": "인증번호가 발송됐어요 (5분 유효)"}

    async def verify_email_code(self, email: str, code: str) -> dict:
        success = await self.repo.verify_code(email, code)
        if not success:
            raise HTTPException(status_code=400, detail="인증번호가 틀렸거나 만료됐어요")
        return {"message": "이메일 인증 완료"}

    async def register(self, data: LocalRegisterRequest) -> UserResponse:
        # 이메일 인증 여부 확인
        if not await self.repo.is_email_verified(data.email):
            raise HTTPException(status_code=400, detail="이메일 인증이 필요해요")

        existing = await self.repo.get_user_by_email(data.email)
        if existing:
            raise HTTPException(status_code=400, detail="이미 존재하는 이메일이에요")

        hashed = AuthService.hash_password(data.password)
        user = await self.repo.create_user(
            email=data.email,
            password_hash=hashed,
            name=data.name,
        )
        plan = UserPlan(
            user_id=user.id,
            plan="free",
            voice_limit_sec=120,
            text_limit=5,
            text_max_length=100,
        )
        self.repo.db.add(plan)
        await self.repo.db.flush()
        return UserResponse.model_validate(user)

    async def login(self, data: LocalLoginRequest) -> TokenResponse:
        existing = await self.repo.get_user_by_email(data.email)
        if not existing:
            raise HTTPException(status_code=401, detail="이메일 또는 비밀번호가 틀렸습니다.")
        if not existing.password_hash:
            raise HTTPException(status_code=401, detail="카카오 로그인 계정입니다.")
        if not AuthService.verify_password(data.password, existing.password_hash):
            raise HTTPException(status_code=401, detail="이메일 또는 비밀번호가 틀렸습니다.")
        token = AuthService._create_token(existing.id)
        return TokenResponse(access_token=token, token_type="bearer")

    async def set_pin(self, user: User, data: PinSetRequest) -> dict:
        if not data.pin.isdigit() or len(data.pin) != 4:
            raise HTTPException(status_code=400, detail="PIN은 4자리 숫자여야 해요")
        hashed_pin = AuthService.hash_password(data.pin)
        await self.repo.update_pin(user.id, hashed_pin)
        return {"message": "PIN이 설정되었어요"}

    async def delete_account(self, user: User, data: DeleteAccountRequest) -> dict:
        if not AuthService.verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="비밀번호가 틀렸어요")
        await self.repo.delete_user(user.id)
        return {"message": "탈퇴 되었습니다."}

    async def change_password(self, user: User, data: ChangePasswordRequest) -> dict:
        if not user.password_hash:
            raise HTTPException(status_code=400, detail="카카오 계정은 비밀번호를 바꿀수 없습니다.")
        if not AuthService.verify_password(data.current_password, user.password_hash):
            raise HTTPException(status_code=401, detail="현재 비밀번호가 틀렸습니다")
        new_hashed = AuthService.hash_password(data.new_password)
        await self.repo.update_password(user.id, new_hashed)
        return {"message": "비밀번호가 변경되었습니다."}

    async def verify_pin(self, user: User, data: PinVerifyRequest) -> dict:
        if not user.has_pin:
            raise HTTPException(status_code=400, detail="Pin이 설정되지 않았습니다")
        if not AuthService.verify_password(data.pin, user.pin_hash):
            raise HTTPException(status_code=401, detail="PIN이 틀렸어요")
        pin_token = create_pin_token(data.pin)
        return {"pin_token": pin_token, "message": "PIN 확인되었어요"}