import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register, checkEmail, sendVerificationCode, verifyEmailCode } from '../api/auth'
import '../styles/RegisterPage.css'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [pin, setPin] = useState('')

  const [emailChecked, setEmailChecked] = useState(false)
  const [emailAvailable, setEmailAvailable] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const [code, setCode] = useState('')
  const [emailVerified, setEmailVerified] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  // 이메일 중복 확인
  const handleCheckEmail = async () => {
    if (!email) return setError('이메일을 입력해주세요')
    setError('')
    try {
      const res = await checkEmail(email)
      setEmailChecked(true)
      setEmailAvailable(res.data.available)
      if (!res.data.available) {
        setError('이미 사용 중인 이메일이에요')
      } else {
        setSuccess('사용 가능한 이메일이에요')
      }
    } catch (e) {
      setError('확인에 실패했어요')
    }
  }

  // 인증번호 발송
  const handleSendCode = async () => {
    if (!emailAvailable) return setError('이메일 중복 확인을 먼저 해주세요')
    setError('')
    setLoading(true)
    try {
      await sendVerificationCode(email)
      setCodeSent(true)
      setSuccess('인증번호가 발송됐어요 (5분 유효)')
    } catch (e) {
      setError(e.response?.data?.detail || '발송에 실패했어요')
    } finally {
      setLoading(false)
    }
  }

  // 인증번호 확인
  const handleVerifyCode = async () => {
    if (!code) return setError('인증번호를 입력해주세요')
    setError('')
    try {
      await verifyEmailCode(email, code)
      setEmailVerified(true)
      setSuccess('이메일 인증이 완료됐어요')
    } catch (e) {
      setError(e.response?.data?.detail || '인증번호가 틀렸어요')
    }
  }

  // 회원가입
  const handleRegister = async () => {
    setError('')
    if (!name || !email || !password || !pin) return setError('모든 항목을 입력해주세요')
    if (!emailVerified) return setError('이메일 인증이 필요해요')
    if (password !== passwordConfirm) return setError('비밀번호가 일치하지 않아요')
    if (pin.length !== 4 || !/^\d+$/.test(pin)) return setError('PIN은 숫자 4자리여야 해요')

    setLoading(true)
    try {
      await register(email, password, name)
      const { login, setPin } = await import('../api/auth')
      const res = await login(email, password)
      localStorage.setItem('token', res.data.access_token)
      await setPin(pin)
      navigate('/login')
    } catch (e) {
      setError(e.response?.data?.detail || '회원가입에 실패했어요')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <div className="register-box">
        <h1 className="register-title">회원가입</h1>

        <input
          className="register-input"
          type="text"
          placeholder="이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* 이메일 + 중복확인 */}
        <div className="register-row">
          <input
            className="register-input flex-1"
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setEmailChecked(false)
              setEmailAvailable(false)
              setCodeSent(false)
              setEmailVerified(false)
            }}
          />
          <button
            className="register-side-btn"
            onClick={handleCheckEmail}
            disabled={!email}
          >
            중복확인
          </button>
        </div>

        {/* 인증번호 발송 */}
        {emailAvailable && !emailVerified && (
          <button
            className="register-button secondary"
            onClick={handleSendCode}
            disabled={loading}
          >
            {codeSent ? '인증번호 재발송' : '인증번호 발송'}
          </button>
        )}

        {/* 인증번호 입력 */}
        {codeSent && !emailVerified && (
          <div className="register-row">
            <input
              className="register-input flex-1"
              type="text"
              placeholder="인증번호 6자리"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
            />
            <button
              className="register-side-btn"
              onClick={handleVerifyCode}
            >
              확인
            </button>
          </div>
        )}

        {/* 인증 완료 표시 */}
        {emailVerified && (
          <p className="register-verified">이메일 인증 완료</p>
        )}

        <input
          className="register-input"
          type="password"
          placeholder="비밀번호"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          className="register-input"
          type="password"
          placeholder="비밀번호 확인"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
        />
        <input
          className="register-input"
          type="password"
          placeholder="PIN 4자리 (대화 보안용)"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          maxLength={4}
        />
        <p className="register-pin-desc">PIN은 대화 내용을 보호하는 4자리 숫자예요</p>

        {error && <p className="register-error">{error}</p>}
        {success && <p className="register-success">{success}</p>}

        <button
          className="register-button"
          onClick={handleRegister}
          disabled={loading || !emailVerified}
        >
          {loading ? '가입 중...' : '회원가입'}
        </button>

        <Link to="/login" className="register-link">이미 계정이 있어요</Link>
      </div>
    </div>
  )
}