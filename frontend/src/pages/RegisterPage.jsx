import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../api/auth'
import '../styles/RegisterPage.css'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    setError('')

    if (!email || !password || !name || !pin) {
      setError('모든 항목을 입력해주세요')
      return
    }
    if (password !== passwordConfirm) {
      setError('비밀번호가 일치하지 않아요')
      return
    }
    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      setError('PIN은 숫자 4자리여야 해요')
      return
    }

    setLoading(true)
    try {
      await register(email, password, name)
      // 회원가입 후 자동 로그인해서 PIN 설정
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
        <input
          className="register-input"
          type="email"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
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
        <p className="register-pin-desc">
          PIN은 대화 내용을 보호하는 4자리 숫자예요
        </p>

        {error && <p className="register-error">{error}</p>}

        <button
          className="register-button"
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? '가입 중...' : '회원가입'}
        </button>

        <Link to="/login" className="register-link">
          이미 계정이 있어요
        </Link>
      </div>
    </div>
  )
}