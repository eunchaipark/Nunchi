import { useNavigate } from 'react-router-dom'
import '../styles/BottomNav.css'

export default function BottomNav({ active }) {
  const navigate = useNavigate()

  return (
    <div className="bottom-nav">
      <button
        className={`nav-item ${active === 'record' ? 'active' : ''}`}
        onClick={() => navigate('/record')}
      >
        <span className="nav-icon">📋</span>
        <span className="nav-label">기록</span>
      </button>

      <button
        className={`nav-item ${active === 'main' ? 'active' : ''}`}
        onClick={() => navigate('/')}
      >
        <span className="nav-icon">🏠</span>
        <span className="nav-label">메인</span>
      </button>

      <button
        className={`nav-item ${active === 'myinfo' ? 'active' : ''}`}
        onClick={() => navigate('/myinfo')}
      >
        <span className="nav-icon">👤</span>
        <span className="nav-label">내정보</span>
      </button>
    </div>
  )
}