from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import engine
from app.domains.auth.controller import router as auth_router
from app.domains.chat.controller import router as chat_router
from app.domains.emotion.controller import router as emotion_router
from app.domains.notification.controller import router as notification_router
from app.domains.usage.controller import router as usage_router
from app.domains.user.controller import router as user_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        async with engine.begin() as conn:
            print("DB 연결 성공!")
    except Exception as e:
        print(f"DB 연결 실패: {e}")
    yield
    await engine.dispose()


app = FastAPI(lifespan=lifespan)

app.include_router(auth_router)  # 회원가입

app.include_router(chat_router)  # CHAT

app.include_router(emotion_router)

app.include_router(notification_router)

app.include_router(usage_router)

app.include_router(user_router)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "Nunchi API"}
