import { useState } from 'react'
import { verifyPin } from '../api/auth'
import useAuthStore from '../store/authStore'
import '../styles/PinModal.css'

export default function PinModal() {
  const setPinToken = useAuthStore((state) => state.setPinToken)

  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleNumber = async (num) => {
    const newPin = pin.length < 4 ? pin + num : pin
    setPin(newPin)
    if (newPin.length === 4) {
      setError('')
      setLoading(true)
      try {
        const res = await verifyPin(newPin)
        setPinToken(res.data.pin_token)
      } catch (e) {
        setError('PIN이 틀렸어요')
        setPin('')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1))
  }

  return (
    <div className="pin-modal-overlay">
      <div className="pin-modal-box">
        <h3 className="pin-modal-title">PIN 재입력</h3>
        <p className="pin-modal-subtitle">보안을 위해 PIN을 다시 입력해주세요</p>

        <div className="pin-modal-dots">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`pin-modal-dot ${pin.length > i ? 'filled' : ''}`} />
          ))}
        </div>

        {error && <p className="pin-modal-error">{error}</p>}

        <div className="pin-modal-keypad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              className="pin-modal-key"
              onClick={() => handleNumber(String(num))}
              disabled={loading}
            >
              {num}
            </button>
          ))}
          <button className="pin-modal-key empty" disabled />
          <button className="pin-modal-key" onClick={() => handleNumber('0')} disabled={loading}>
            0
          </button>
          <button className="pin-modal-key delete" onClick={handleDelete} disabled={loading}>
            ←
          </button>
        </div>
      </div>
    </div>
  )
}