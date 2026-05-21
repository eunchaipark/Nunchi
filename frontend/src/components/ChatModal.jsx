import {useState, useEffect, useRef} from 'react'
import {sendMessage, getChatHistory} from '../api/chat'
import '../styles/ChatModal.css'
import {getUsage} from "../api/usage";
import useAuthStore from '../store/authStore'

export default function ChatModal({pinToken, onClose}) {
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [mode, setMode] = useState(null)

    // 음성 관련
    const [isRecording, setIsRecording] = useState(false)
    const [transcript, setTranscript] = useState('')
    const [voiceSeconds, setVoiceSeconds] = useState(0)
    const [remainingSeconds, setRemainingSeconds] = useState(120)
    const recognitionRef = useRef(null)
    const timerRef = useRef(null)
    const startTimeRef = useRef(null)
    const messagesEndRef = useRef(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: 'smooth'})
    }, [messages])

    useEffect(() => {
        return () => {
            if (recognitionRef.current) recognitionRef.current.stop()
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [])

    useEffect(() => {
        if (!mode) return
        const fetchUsage = async () => {
            try {
                const res = await getUsage()
                setRemainingSeconds(res.data.voice_remaining_sec)
            } catch (e) {
                console.error(e)
            }
        }
        fetchUsage()
    }, [mode, pinToken])

    // 모드 선택 후 오늘 대화 기록 불러오기
    const [historyLoading, setHistoryLoading] = useState(true)

    // 모드 선택 후 오늘 대화 기록 불러오기
    useEffect(() => {
            if (!mode) return
            const fetchHistory = async () => {
                setHistoryLoading(true)
                try {
                    const res = await getChatHistory(pinToken)
                    const today = new Date().toLocaleDateString('ko-KR', {timeZone: 'Asia/Seoul'})
                    const todayMessages = res.data
                        .filter(conv => {
                            const localDate = new Date(conv.created_at + 'Z').toLocaleDateString('ko-KR', {timeZone: 'Asia/Seoul'})
                            return localDate === today
                        })
                        .reverse()
                        .flatMap(conv => [
                            {role: 'user', content: conv.content},
                            {role: 'ai', content: conv.ai_response},
                        ])
                    setMessages(todayMessages)
                } catch (e) {
                    if (e.response?.data?.detail === 'PIN_EXPIRED') {
                        useAuthStore.getState().setShowPinModal(true)
                    }
                } finally {
                    setHistoryLoading(false)
                }
            }
            fetchHistory()
        }, [mode]
    )

    const startRecording = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert('이 브라우저는 음성 인식을 지원하지 않아요. 크롬을 사용해주세요.')
            return
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        const recognition = new SpeechRecognition()
        recognition.lang = 'ko-KR'
        recognition.continuous = true
        recognition.interimResults = true

        recognition.onresult = (event) => {
            let finalTranscript = ''
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript
                }
            }
            if (finalTranscript) {
                setTranscript(prev => prev + finalTranscript)
            }
        }

        recognition.onerror = (event) => {
            console.error('음성 인식 오류:', event.error)
            stopRecording()
        }

        recognition.onend = () => {
            setIsRecording(false)
        }

        recognitionRef.current = recognition
        recognition.start()
        setIsRecording(true)
        setTranscript('')
        startTimeRef.current = Date.now()

        timerRef.current = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
            setVoiceSeconds(elapsed)
            if (elapsed >= remainingSeconds - 5) {
                stopRecording()
            }
        }, 1000)
    }

    const stopRecording = () => {
        if (recognitionRef.current) recognitionRef.current.stop()
        if (timerRef.current) clearInterval(timerRef.current)
        setIsRecording(false)
    }

    const handleVoiceSend = async () => {
        if (!transcript.trim()) return
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
        const userMessage = transcript.trim()
        setTranscript('')
        setMessages(prev => [...prev, {role: 'user', content: userMessage}])
        setLoading(true)
        try {
            const res = await sendMessage(userMessage, pinToken, elapsed)
            setMessages(prev => [...prev, {role: 'ai', content: res.data.message}])
            setRemainingSeconds(prev => Math.max(0, prev - elapsed))
        } catch (e) {
            const detail = e.response?.data?.detail
            setMessages(prev => [...prev, {role: 'system', content: detail || '오류가 발생했어요.'}])
        } finally {
            setLoading(false)
            setVoiceSeconds(0)
        }
    }

    const handleTextSend = async () => {
        if (!input.trim() || loading) return
        const userMessage = input.trim()
        setInput('')
        setMessages(prev => [...prev, {role: 'user', content: userMessage}])
        setLoading(true)
        try {
            const res = await sendMessage(userMessage, pinToken)
            setMessages(prev => [...prev, {role: 'ai', content: res.data.message}])
        } catch (e) {
            const detail = e.response?.data?.detail
            setMessages(prev => [...prev, {role: 'system', content: detail || '오류가 발생했어요.'}])
        } finally {
            setLoading(false)
        }
    }

    // 모드 선택 화면
    if (!mode) {
        return (
            <div className="modal-overlay">
                <div className="modal-mode-box">
                    <h3 className="modal-mode-title">대화 방식 선택</h3>
                    <p className="modal-mode-subtitle">어떻게 대화할까요?</p>
                    <button className="modal-mode-button text" onClick={() => setMode('text')}>
                        텍스트로 대화
                    </button>
                    <button className="modal-mode-button voice" onClick={() => setMode('voice')}>
                        음성으로 대화
                    </button>
                    <button className="modal-mode-cancel" onClick={onClose}>취소</button>
                </div>
            </div>
        )
    }

    return (
        <div className="modal-overlay">
            <div className="modal-chat-box">

                <div className="modal-header">
                    <h3 className="modal-title">
                        {mode === 'voice' ? '음성 대화' : '텍스트 대화'}
                    </h3>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-messages">
                    {historyLoading ? (
                        <p className="modal-empty">불러오는 중...</p>
                    ) : messages.length === 0 ? (
                        <p className="modal-empty">
                            {mode === 'voice' ? '버튼을 눌러 말씀해주세요' : '안녕하세요! 무슨 이야기든 편하게 해주세요'}
                        </p>
                    ) : (
                        messages.map((msg, i) => (
                            <div key={i} className={`modal-message ${msg.role}`}>
                                <div className={`modal-bubble ${msg.role}`}>
                                    {msg.content}
                                </div>
                            </div>
                        ))
                    )}
                    {loading && (
                        <div className="modal-message ai">
                            <div className="modal-bubble ai loading">
                                <span>.</span><span>.</span><span>.</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef}/>
                </div>

                {mode === 'voice' && (
                    <div className="modal-voice-box">
                        {transcript && <p className="modal-transcript">{transcript}</p>}
                        {isRecording && (
                            <p className="modal-timer">
                                🔴 녹음 중 {voiceSeconds}초 / 남은 시간 {remainingSeconds - voiceSeconds}초
                            </p>
                        )}
                        <div className="modal-voice-buttons">
                            <button
                                className={`modal-voice-btn ${isRecording ? 'recording' : ''}`}
                                onClick={isRecording ? stopRecording : startRecording}
                                disabled={loading || remainingSeconds <= 5}
                            >
                                {isRecording ? '중지' : '녹음 시작'}
                            </button>
                            {transcript && !isRecording && (
                                <button className="modal-send-voice" onClick={handleVoiceSend} disabled={loading}>
                                    전송
                                </button>
                            )}
                        </div>
                        {remainingSeconds <= 5 && (
                            <p className="modal-voice-limit">오늘 음성 한도를 다 사용했어요</p>
                        )}
                    </div>
                )}

                {mode === 'text' && (
                    <div className="modal-input-box">
                        <input
                            className="modal-input"
                            type="text"
                            placeholder="메시지를 입력하세요..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleTextSend()}
                            disabled={loading}
                        />
                        <button
                            className="modal-send"
                            onClick={handleTextSend}
                            disabled={loading || !input.trim()}
                        >
                            전송
                        </button>
                    </div>
                )}

            </div>
        </div>
    )
}