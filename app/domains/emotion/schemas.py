from pydantic import BaseModel
from datetime import datetime


class EmotionScoreResponse(BaseModel):
    id: int
    loneliness: float
    anxiety: float
    depression: float
    vitality: float
    connection: float
    hope: float
    overall_risk: float
    recorded_at: datetime

    class Config:
        from_attributes = True


class EmotionReportResponse(BaseModel):
    user_id: int
    avg_loneliness: float
    avg_anxiety: float
    avg_depression: float
    avg_vitality: float
    avg_connection: float
    avg_hope: float
    avg_overall_risk: float
    max_overall_risk: float
    period: str


class RiskResponse(BaseModel):
    user_id: int
    overall_risk: float
    status: str


class EmotionRangeResponse(BaseModel):
    date: str
    avg_overall_risk: float
    avg_loneliness: float
    avg_anxiety: float
    avg_depression: float
    avg_vitality: float
    avg_connection: float
    avg_hope: float


class RecentDayResponse(BaseModel):
    date: str
    avg_overall_risk: float
    avg_loneliness: float
    avg_anxiety: float
    avg_depression: float
    avg_vitality: float
    avg_connection: float
    avg_hope: float


class WeeklySummaryResponse(BaseModel):
    avg_overall_risk: float
    worst_day: str
    worst_risk: float
    top_emotion: str
    top_emotion_value: float
    total_days: int
