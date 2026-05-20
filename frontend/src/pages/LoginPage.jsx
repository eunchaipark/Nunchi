import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../api/auth'
import useAuthStore from '../store/authStore'
import '../styles/LoginPage.css'
import NunchiLogo from '../images/Nunchi.svg'
import KaKaoLogin from '../images/kakao_login.svg'

export default function LoginPage() {
  const navigate = useNavigate()
  const setToken = useAuthStore((state) => state.setToken)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError('')
    setLoading(true)
    try {
      const res = await login(email, password)
      setToken(res.data.access_token)
      navigate('/pin')
    } catch (e) {
      setError('이메일 또는 비밀번호가 틀렸어요')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1 className="login-title">
          <img src={NunchiLogo} alt="눈치 로고" style={{ width: '100%', height: 'auto', margin: 8 }} />
        </h1>
        <p className="login-subtitle">로그인</p>

        <input
          className="login-input"
          type="email"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="login-input"
          type="password"
          placeholder="비밀번호"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
        />

        {error && <p className="login-error">{error}</p>}

        <button
          className="login-button"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? '로그인 중...' : '로그인'}
        </button>

        <Link to="/register" className="login-link">
          회원가입
        </Link>

        <button className="kakao-button" disabled>
          <img src={KaKaoLogin} alt="카카오 로그인" className="kakao-img"/>
        </button>
      </div>
    </div>
  )
}