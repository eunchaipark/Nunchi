import {useState, useEffect} from 'react'
import {useLocation} from 'react-router-dom'
import useAuthStore from '../store/authStore'
import {getMe} from '../api/auth'
import {getChatHistory} from '../api/chat'
import {getDailyEmotion, getEmotionRange} from '../api/emotion'
import BottomNav from '../components/BottomNav'
import EmotionChart from '../components/EmotionChart'
import '../styles/RecordPage.css'

export default function RecordPage() {
    const pinToken = useAuthStore((state) => state.pinToken)
    const location = useLocation()
    const params = new URLSearchParams(location.search)
    const targetUserId = params.get('userId')
    const targetUserName = params.get('userName')
    const isGuardian = !!targetUserId

    const [user, setUser] = useState(null)
    const [tab, setTab] = useState(isGuardian ? 'emotion' : 'chat')

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
    const [chatHistory, setChatHistory] = useState([])

    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
    const [endDate, setEndDate] = useState('')
    const [emotion, setEmotion] = useState(null)
    const [emotionRange, setEmotionRange] = useState([])

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const today = new Date().toISOString().split('T')[0]

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await getMe()
                setUser(res.data)
            } catch (e) {
                console.error(e)
            }
        }
        fetchUser()
    }, [])

    useEffect(() => {
        if (tab === 'chat' && !isGuardian) {
            fetchChatHistory(today)
        }
    }, [tab]) // eslint-disable-line react-hooks/exhaustive-deps

    const fetchChatHistory = async (date) => {
        setError('')
        setChatHistory([])
        setLoading(true)
        try {
            const res = await getChatHistory(pinToken)
            const filtered = res.data
                .filter(conv => {
                    const localDate = new Date(conv.created_at + 'Z').toLocaleDateString('ko-KR', {
                        timeZone: 'Asia/Seoul'
                    })
                    const targetDate = new Date(date).toLocaleDateString('ko-KR', {
                        timeZone: 'Asia/Seoul'
                    })
                    return localDate === targetDate
                })
                .reverse()
            if (filtered.length === 0) setError('해당 날짜의 대화가 없어요')
            setChatHistory(filtered)
        } catch (e) {
            setError('대화 기록을 불러오지 못했어요')
        } finally {
            setLoading(false)
        }
    }

    const fetchEmotion = async () => {
        const userId = targetUserId || user?.id
        if (!userId) return
        setError('')
        setEmotion(null)
        setEmotionRange([])
        setLoading(true)
        try {
            if (endDate && endDate !== startDate) {
                const res = await getEmotionRange(userId, startDate, endDate)
                setEmotionRange(res.data)
            } else {
                const res = await getDailyEmotion(userId, startDate)
                setEmotion(res.data)
            }
        } catch (e) {
            setError('감정 데이터가 없어요')
        } finally {
            setLoading(false)
        }
    }

    const handleTabChange = (newTab) => {
        setTab(newTab)
        setError('')
        if (newTab === 'chat' && !isGuardian) {
            fetchChatHistory(selectedDate)
        }
    }

    return (
        <div className="record-container">
            <div className="record-box">

                <div className="record-header">
                    <h2 className="record-title">
                        {isGuardian ? `${targetUserName}님의 기록` : '기록'}
                    </h2>
                </div>

                <div className="record-tabs">
                    {!isGuardian && (
                        <button
                            className={`record-tab ${tab === 'chat' ? 'active' : ''}`}
                            onClick={() => handleTabChange('chat')}
                        >
                            대화 기록
                        </button>
                    )}
                    <button
                        className={`record-tab ${tab === 'emotion' ? 'active' : ''}`}
                        onClick={() => handleTabChange('emotion')}
                    >
                        감정 그래프
                    </button>
                </div>

                {/* 대화 기록 탭 */}
                {tab === 'chat' && !isGuardian && (
                    <>
                        <div className="record-date-picker">
                            <label className="record-date-label">날짜 선택</label>
                            <input
                                className="record-date-input"
                                type="date"
                                value={selectedDate}
                                onChange={(e) => {
                                    setSelectedDate(e.target.value)
                                    fetchChatHistory(e.target.value)
                                }}
                                max={today}
                            />
                        </div>

                        <div className="record-content">
                            {loading && <p className="record-loading">불러오는 중...</p>}
                            {error && <p className="record-error">{error}</p>}
                            {!loading && chatHistory.map((conv, i) => (
                                <div key={i} className="record-conversation">
                                    <div className="record-bubble user">{conv.content}</div>
                                    {conv.fixed_content && conv.fixed_content !== conv.content && (
                                        <div className="record-fixed">교정: {conv.fixed_content}</div>
                                    )}
                                    <div className="record-bubble ai">{conv.ai_response}</div>
                                    <p className="record-time">
                                        {new Date(conv.created_at + 'Z').toLocaleTimeString('ko-KR', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* 감정 그래프 탭 */}
                {tab === 'emotion' && (
                    <>
                        <div className="record-date-range">
                            <div className="record-date-picker">
                                <label className="record-date-label">시작 날짜</label>
                                <input
                                    className="record-date-input"
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    max={today}
                                />
                            </div>
                            <div className="record-date-picker">
                                <label className="record-date-label">종료 날짜 (선택)</label>
                                <input
                                    className="record-date-input"
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    min={startDate}
                                    max={today}
                                />
                            </div>
                            <button className="record-emotion-btn" onClick={fetchEmotion}>
                                조회
                            </button>
                        </div>

                        <div className="record-content">
                            {loading && <p className="record-loading">불러오는 중...</p>}
                            {error && <p className="record-error">{error}</p>}
                            {!loading && (
                                <EmotionChart
                                    emotion={emotion}
                                    emotionRange={emotionRange}
                                    date={startDate}
                                />
                            )}
                        </div>
                    </>
                )}

            </div>
            <BottomNav active="record"/>
        </div>
    )
}