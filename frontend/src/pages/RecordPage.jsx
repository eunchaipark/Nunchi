import { useState, useEffect } from 'react'
import useAuthStore from '../store/authStore'
import { getMe } from '../api/auth'
import { getChatHistory } from '../api/chat'
import { getDailyEmotion } from '../api/emotion'
import BottomNav from '../components/BottomNav'
import EmotionChart from '../components/EmotionChart'
import '../styles/RecordPage.css'

export default function RecordPage() {
  const pinToken = useAuthStore((state) => state.pinToken)

  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('chat')
  const [selectedDate, setSelectedDate] = useState('')
  const [chatHistory, setChatHistory] = useState([])
  const [emotion, setEmotion] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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

  const handleDateSelect = async (date) => {
    setSelectedDate(date)
    setError('')
    setChatHistory([])
    setEmotion(null)
    setLoading(true)

    try {
      if (tab === 'chat') {
        const res = await getChatHistory(pinToken)
        const filtered = res.data.filter(conv =>
          conv.created_at.startsWith(date)
        ).reverse()
        if (filtered.length === 0) {
          setError('해당 날짜의 대화가 없어요')
        }
        setChatHistory(filtered)
      } else {
        if (!user) return
        const res = await getDailyEmotion(user.id, date)
        setEmotion(res.data)
      }
    } catch (e) {
      setError('해당 날짜의 데이터가 없어요')
    } finally {
      setLoading(false)
    }
  }

  // 탭 변경 시 날짜 다시 조회
  const handleTabChange = async (newTab) => {
    setTab(newTab)
    setError('')
    setChatHistory([])
    setEmotion(null)
    if (selectedDate) {
      setLoading(true)
      try {
        if (newTab === 'chat') {
          const res = await getChatHistory(pinToken)
          const filtered = res.data.filter(conv =>
            conv.created_at.startsWith(selectedDate)
          ).reverse()
          if (filtered.length === 0) {
            setError('해당 날짜의 대화가 없어요')
          }
          setChatHistory(filtered)
        } else {
          if (!user) return
          const res = await getDailyEmotion(user.id, selectedDate)
          setEmotion(res.data)
        }
      } catch (e) {
        setError('해당 날짜의 데이터가 없어요')
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="record-container">
      <div className="record-box">

        <div className="record-header">
          <h2 className="record-title">기록</h2>
        </div>

        <div className="record-tabs">
          <button
            className={`record-tab ${tab === 'chat' ? 'active' : ''}`}
            onClick={() => handleTabChange('chat')}
          >
            대화 기록
          </button>
          <button
            className={`record-tab ${tab === 'emotion' ? 'active' : ''}`}
            onClick={() => handleTabChange('emotion')}
          >
            감정 그래프
          </button>
        </div>

        <div className="record-date-picker">
          <label className="record-date-label">날짜 선택</label>
          <input
            className="record-date-input"
            type="date"
            value={selectedDate}
            onChange={(e) => handleDateSelect(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>

        <div className="record-content">
          {loading && <p className="record-loading">불러오는 중...</p>}
          {error && <p className="record-error">{error}</p>}

          {tab === 'chat' && !loading && (
            <>
              {chatHistory.map((conv, i) => (
                <div key={i} className="record-conversation">
                  <div className="record-bubble user">
                    {conv.content}
                  </div>
                  {conv.fixed_content && conv.fixed_content !== conv.content && (
                    <div className="record-fixed">
                      교정: {conv.fixed_content}
                    </div>
                  )}
                  <div className="record-bubble ai">
                    {conv.ai_response}
                  </div>
                  <p className="record-time">
                    {new Date(conv.created_at).toLocaleTimeString('ko-KR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              ))}
            </>
          )}

          {tab === 'emotion' && !loading && (
            <EmotionChart emotion={emotion} date={selectedDate} />
          )}
        </div>

      </div>
      <BottomNav active="record" />
    </div>
  )
}