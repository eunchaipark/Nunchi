import {useState, useEffect} from 'react'
import useAuthStore from '../store/authStore'
import {getMe} from '../api/auth'
import {getDailyEmotion, getRecentDay, getWeeklySummary} from '../api/emotion'
import {getUsage} from '../api/usage'
import BottomNav from '../components/BottomNav'
import ChatModal from '../components/ChatModal'
import {getMyElders} from '../api/user'
import '../styles/MainPage.css'
import { useNavigate } from 'react-router-dom'

export default function MainPage() {
    const {user, setUser} = useAuthStore()
    const pinToken = useAuthStore((state) => state.pinToken)
    const navigate = useNavigate()
    const [emotion, setEmotion] = useState(null)
    const [recentDay, setRecentDay] = useState(null)
    const [weeklySummary, setWeeklySummary] = useState(null)
    const [usage, setUsage] = useState(null)
    const [showChat, setShowChat] = useState(false)
    const [loading, setLoading] = useState(true)
    const [elders, setElders] = useState([])
    const [showElders, setShowElders] = useState(false)
    const today = new Date().toLocaleDateString('ko-KR', {
        year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
    })

    useEffect(() => {
        const fetchData = async () => {
            try {
                const meRes = await getMe()
                setUser(meRes.data)
                const userId = meRes.data.id
                const today = new Date().toISOString().split('T')[0]
                const eldersRes = await getMyElders()
                if (eldersRes.data.length > 0) setElders(eldersRes.data)

                const [usageRes, emotionRes, recentRes, weeklyRes] = await Promise.allSettled([
                    getUsage(),
                    getDailyEmotion(userId, today),
                    getRecentDay(userId),
                    getWeeklySummary(userId),
                ])

                if (usageRes.status === 'fulfilled') setUsage(usageRes.value.data)
                if (emotionRes.status === 'fulfilled') setEmotion(emotionRes.value.data)
                if (recentRes.status === 'fulfilled') setRecentDay(recentRes.value.data)
                if (weeklyRes.status === 'fulfilled') setWeeklySummary(weeklyRes.value.data)
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getRiskColor = (risk) => {
        if (risk >= 7.0) return '#C0392B'
        if (risk >= 5.0) return '#E67E22'
        return '#86a394'
    }

    const getRiskLabel = (risk) => {
        if (risk >= 7.0) return '위험'
        if (risk >= 5.0) return '주의'
        return '안정'
    }

    const getCompareText = (today, recent, key) => {
        if (!today || !recent) return null
        const diff = (today[key] - recent[key]).toFixed(1)
        if (diff > 0) return {text: `+${diff}`, up: true}
        if (diff < 0) return {text: `${diff}`, up: false}
        return null
    }

    const emotionItems = emotion ? [
        {label: ' 외로움', key: 'avg_loneliness', value: emotion.avg_loneliness},
        {label: ' 불안', key: 'avg_anxiety', value: emotion.avg_anxiety},
        {label: ' 우울', key: 'avg_depression', value: emotion.avg_depression},
        {label: ' 활력', key: 'avg_vitality', value: emotion.avg_vitality},
        {label: ' 유대감', key: 'avg_connection', value: emotion.avg_connection},
        {label: ' 희망', key: 'avg_hope', value: emotion.avg_hope},
    ] : []

    return (
        <div className="main-container">
            <div className="main-box">

                {/* 상단 헤더 */}
                <div className="main-header">
                    <p className="main-date">{today}</p>
                    <div className="main-header-row">
                        <h2 className="main-greeting">{user?.name || ''}님, 안녕하세요 </h2>
                        {elders.length > 0 && (
                            <button className="main-elder-btn" onClick={() => setShowElders(!showElders)}>
                                담당자
                            </button>
                        )}
                    </div>
                </div>

                {/* 담당 노인 목록 */}
                {showElders && elders.length > 0 && (
                    <div className="main-elder-list">
                        {elders.map((elder, i) => (
                            <button
                                key={i}
                                className="main-elder-item"
                                onClick={() => navigate(`/record?userId=${elder.id}&userName=${elder.name}`)}
                            >
                                <span>{elder.name}</span>
                                <span>›</span>
                            </button>
                        ))}
                    </div>
                )}

                {/* 오늘 감정 카드 */}
                <div className="main-emotion-card">
                    {loading ? (
                        <p className="main-emotion-loading">불러오는 중...</p>
                    ) : emotion ? (
                        <>
                            <div className="main-emotion-top">
                                <p className="main-emotion-label">오늘의 감정 상태</p>
                                <div className="main-emotion-status-row">
                                    <span className="main-emotion-status"
                                          style={{color: getRiskColor(emotion.avg_overall_risk)}}>
                                      {getRiskLabel(emotion.avg_overall_risk)}
                                    </span>
                                    <span className="main-emotion-score">{emotion.avg_overall_risk}점</span>
                                </div>
                            </div>
                            <div className="main-emotion-details">
                                {emotionItems.map((item, i) => {
                                    const compare = getCompareText(emotion, recentDay, item.key)
                                    return (
                                        <div key={i} className="main-emotion-item">
                                            <span>{item.label}</span>
                                            <div className="main-emotion-right">
                                                <span>{item.value}</span>
                                                {compare && (
                                                    <span className={`main-emotion-diff ${compare.up ? 'up' : 'down'}`}>
                            {compare.text}
                          </span>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                            {recentDay && (
                                <p className="main-compare-label">
                                    {recentDay.date} 대비
                                </p>
                            )}
                        </>
                    ) : (
                        <p className="main-emotion-empty">오늘 아직 대화를 시작하지 않았어요</p>
                    )}
                </div>

                {/* 이번 주 요약 카드 */}
                {weeklySummary && (
                    <div className="main-weekly-card">
                        <p className="main-weekly-title">이번 주 요약</p>
                        <div className="main-weekly-grid">
                            <div className="main-weekly-item">
                                <span className="main-weekly-item-label">평균 위험도</span>
                                <span className="main-weekly-item-value"
                                      style={{color: getRiskColor(weeklySummary.avg_overall_risk)}}>
                  {weeklySummary.avg_overall_risk}점
                </span>
                            </div>
                            <div className="main-weekly-item">
                                <span className="main-weekly-item-label">가장 힘든 날</span>
                                <span className="main-weekly-item-value">{weeklySummary.worst_day.slice(5)}</span>
                            </div>
                            <div className="main-weekly-item">
                                <span className="main-weekly-item-label">주요 감정</span>
                                <span className="main-weekly-item-value">{weeklySummary.top_emotion}</span>
                            </div>
                            <div className="main-weekly-item">
                                <span className="main-weekly-item-label">대화한 날</span>
                                <span className="main-weekly-item-value">{weeklySummary.total_days}일</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* 사용량 */}
                {usage && (
                    <div className="main-usage">
                        <div className="main-usage-item">
                            <span className="main-usage-label">텍스트</span>
                            <span className="main-usage-value">{usage.text_remaining}/{usage.text_limit}회 남음</span>
                        </div>
                        <div className="main-usage-divider"/>
                        <div className="main-usage-item">
                            <span className="main-usage-label">음성</span>
                            <span className="main-usage-value">{usage.voice_remaining_sec}초 남음</span>
                        </div>
                    </div>
                )}

                {/* 대화 시작 버튼 */}
                <button className="main-chat-button" onClick={() => setShowChat(true)}>
                    오늘의 대화 시작하기
                </button>

            </div>

            <BottomNav active="main"/>

            {showChat && (
                <ChatModal pinToken={pinToken} onClose={() => setShowChat(false)}/>
            )}
        </div>
    )
}