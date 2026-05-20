import { useNavigate } from 'react-router-dom'
import '../styles/BottomNav.css'
import { ReactComponent as MainIcon } from '../images/Home-House.svg'
import { ReactComponent as MeIcon} from '../images/me.svg'
import { ReactComponent as RecordIcon} from '../images/record.svg'


export default function BottomNav({ active }) {
  const navigate = useNavigate()

  return (
    <div className="bottom-nav">
      <button
        className={`nav-item ${active === 'record' ? 'active' : ''}`}
        onClick={() => navigate('/record')}
      >
         <RecordIcon className={`record-icon ${active === 'record' ? 'active' : ''}`} />
      </button>

      <button
        className={`nav-item ${active === 'main' ? 'active' : ''}`}
        onClick={() => navigate('/')}
      >
        <MainIcon className={`main-icon ${active === 'main' ? 'active' : ''}`} />
      </button>

      <button
        className={`nav-item ${active === 'myinfo' ? 'active' : ''}`}
        onClick={() => navigate('/myinfo')}
      >
        <MeIcon className={`me-icon ${active === 'myinfo' ? 'active' : ''}`} />
      </button>
    </div>
  )
}