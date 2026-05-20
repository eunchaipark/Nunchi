import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { verifyPin } from '../api/auth'
import useAuthStore from '../store/authStore'
import '../styles/PinPage.css'

export default function PinPage() {
  const navigate = useNavigate()
  const setPinToken = useAuthStore((state) => state.setPinToken)
  const logout = useAuthStore((state) => state.logout)

  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handlePinInput = (num) => {
    if (pin.length < 4) {
      setPin(prev => prev + num)
    }
  }

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1))
  }

  const handleVerify = async (currentPin) => {
    if (currentPin.length !== 4) return
    setError('')
    setLoading(true)
    try {
      const res = await verifyPin(currentPin)
      setPinToken(res.data.pin_token)
      navigate('/')
    } catch (e) {
      setError('PIN이 틀렸어요')
      setPin('')
    } finally {
      setLoading(false)
    }
  }

  const handleNumber = (num) => {
    const newPin = pin.length < 4 ? pin + num : pin
    setPin(newPin)
    if (newPin.length === 4) {
      handleVerify(newPin)
    }
  }

  return (
    <div className="pin-container">
      <div className="pin-box">
        <h2 className="pin-title">PIN 입력</h2>
        <p className="pin-subtitle">4자리 PIN을 입력해주세요</p>

        <div className="pin-dots">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`pin-dot ${pin.length > i ? 'filled' : ''}`}
            />
          ))}
        </div>

        {error && <p className="pin-error">{error}</p>}

        <div className="pin-keypad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              className="pin-key"
              onClick={() => handleNumber(String(num))}
              disabled={loading}
            >
              {num}
            </button>
          ))}
          <button className="pin-key empty" disabled />
          <button
            className="pin-key"
            onClick={() => handleNumber('0')}
            disabled={loading}
          >
            0
          </button>
          <button
            className="pin-key delete"
            onClick={handleDelete}
            disabled={loading}
          >
            ←
          </button>
        </div>

        <button className="pin-logout" onClick={logout}>
          로그아웃
        </button>
      </div>
    </div>
  )
}