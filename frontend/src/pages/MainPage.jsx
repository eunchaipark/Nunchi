import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import { getMe } from '../api/auth'
import { getDailyEmotion } from '../api/emotion'
import { getUsage } from '../api/usage'
import BottomNav from '../components/BottomNav'
import ChatModal from '../components/ChatModal'
import '../styles/MainPage.css'

export default function MainPage() {
  const navigate = useNavigate()
  const { user, setUser } = useAuthStore()
  const pinToken = useAuthStore((state) => state.pinToken)

  const [emotion, setEmotion] = useState(null)
  const [usage, setUsage] = useState(null)
  const [showChat, setShowChat] = useState(false)
  const [loading, setLoading] = useState(true)

  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })

  const todayISO = new Date().toISOString().split('T')[0]

  useEffect(() => {
    const fetchData = async () => {
      try {
        const meRes = await getMe()
        setUser(meRes.data)

        const usageRes = await getUsage()
        setUsage(usageRes.data)

        const emotionRes = await getDailyEmotion(meRes.data.id, todayISO)
        setEmotion(emotionRes.data)
      } catch (e) {
        // 감정 데이터 없으면 null 유지
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const getRiskColor = (risk) => {
    if (risk >= 7.0) return '#ff4444'
    if (risk >= 5.0) return '#ffaa00'
    return '#44cc88'
  }

  const getRiskLabel = (risk) => {
    if (risk >= 7.0) return '위험'
    if (risk >= 5.0) return '주의'
    return '안정'
  }

  return (
    <div className="main-container">
      <div className="main-box">

        {/* 상단 */}
        <div className="main-header">
          <p className="main-date">{today}</p>
          <h2 className="main-greeting">
            {user?.name || ''}님, 안녕하세요 👋
          </h2>
        </div>

        {/* 감정 상태 */}
        <div className="main-emotion-card">
          {loading ? (
            <p className="main-emotion-loading">불러오는 중...</p>
          ) : emotion ? (
            <>
              <p className="main-emotion-label">오늘의 감정 상태</p>
              <div
                className="main-emotion-circle"
                style={{ borderColor: getRiskColor(emotion.avg_overall_risk) }}
              >
                <span
                  className="main-emotion-status"
                  style={{ color: getRiskColor(emotion.avg_overall_risk) }}
                >
                  {getRiskLabel(emotion.avg_overall_risk)}
                </span>
                <span className="main-emotion-score">
                  {emotion.avg_overall_risk}점
                </span>
              </div>
              <div className="main-emotion-details">
                <div className="main-emotion-item">
                  <span>😔 외로움</span>
                  <span>{emotion.avg_loneliness}</span>
                </div>
                <div className="main-emotion-item">
                  <span>😰 불안</span>
                  <span>{emotion.avg_anxiety}</span>
                </div>
                <div className="main-emotion-item">
                  <span>😢 우울</span>
                  <span>{emotion.avg_depression}</span>
                </div>
                <div className="main-emotion-item">
                  <span>✨ 활력</span>
                  <span>{emotion.avg_vitality}</span>
                </div>
                <div className="main-emotion-item">
                  <span>🤝 유대감</span>
                  <span>{emotion.avg_connection}</span>
                </div>
                <div className="main-emotion-item">
                  <span>🌟 희망</span>
                  <span>{emotion.avg_hope}</span>
                </div>
              </div>
            </>
          ) : (
            <p className="main-emotion-empty">
              오늘 아직 대화를 시작하지 않았어요
            </p>
          )}
        </div>

        {/* 사용량 */}
        {usage && (
          <div className="main-usage">
            <div className="main-usage-item">
              <span>텍스트</span>
              <span>{usage.text_remaining}/{usage.text_limit}회 남음</span>
            </div>
            <div className="main-usage-item">
              <span>음성</span>
              <span>{usage.voice_remaining_sec}초 남음</span>
            </div>
          </div>
        )}

        {/* 대화 시작 버튼 */}
        <button
          className="main-chat-button"
          onClick={() => setShowChat(true)}
        >
          오늘의 대화 시작하기 💬
        </button>

      </div>

      {/* 하단 네비게이션 */}
      <BottomNav active="main" />

      {/* 채팅 모달 */}
      {showChat && (
        <ChatModal
          pinToken={pinToken}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  )
}