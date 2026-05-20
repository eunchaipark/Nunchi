import {useState, useEffect} from 'react'
import {useNavigate} from 'react-router-dom'
import useAuthStore from '../store/authStore'
import {getMe, changePassword, deleteAccount} from '../api/auth'
import {getUsage} from '../api/usage'
import BottomNav from '../components/BottomNav'
import '../styles/MyInfoPage.css'

export default function MyInfoPage() {
    const navigate = useNavigate()
    const {logout} = useAuthStore()

    const [user, setUser] = useState(null)
    const [usage, setUsage] = useState(null)
    const [loading, setLoading] = useState(true)

    const [showChangePassword, setShowChangePassword] = useState(false)
    const [showDeleteAccount, setShowDeleteAccount] = useState(false)

    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [deletePassword, setDeletePassword] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        const fetchData = async () => {
            try {
                const meRes = await getMe()
                setUser(meRes.data)
                const usageRes = await getUsage()
                setUsage(usageRes.data)
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const handleChangePassword = async () => {
        setError('')
        setSuccess('')
        try {
            await changePassword(currentPassword, newPassword)
            setSuccess('비밀번호가 변경되었어요')
            setCurrentPassword('')
            setNewPassword('')
            setShowChangePassword(false)
        } catch (e) {
            setError(e.response?.data?.detail || '비밀번호 변경에 실패했어요')
        }
    }

    const handleDeleteAccount = async () => {
        setError('')
        try {
            await deleteAccount(deletePassword)
            logout()
            navigate('/login')
        } catch (e) {
            setError(e.response?.data?.detail || '탈퇴에 실패했어요')
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    if (loading) return <div className="myinfo-loading">불러오는 중...</div>

    return (
        <div className="myinfo-container">
            <div className="myinfo-box">

                {/* 헤더 */}
                <div className="myinfo-header">
                    <h2 className="myinfo-title">내 정보</h2>
                </div>

                {/* 유저 정보 */}
                <div className="myinfo-card">
                    <div className="myinfo-avatar">
                        {user?.name?.[0] || '?'}
                    </div>
                    <div className="myinfo-user-info">
                        <p className="myinfo-name">{user?.name}</p>
                        <p className="myinfo-email">{user?.email}</p>
                    </div>
                </div>

                {/* 플랜 정보 */}
                {usage && (
                    <div className="myinfo-plan-card">
                        <div className="myinfo-plan-row">
                            <p className="myinfo-plan-label">현재 플랜</p>
                            <p className="myinfo-plan-name">
                                {usage.plan === 'free' ? '무료' : usage.plan === 'basic' ? '베이직' : '프리미엄'}
                            </p>
                        </div>
                        <div className="myinfo-plan-usage">
                            <div className="myinfo-plan-item">
                                <span>텍스트</span>
                                <span>{usage.text_remaining}/{usage.text_limit}회 남음</span>
                            </div>
                            <div className="myinfo-plan-item">
                                <span>음성</span>
                                <span>{usage.voice_remaining_sec}초 남음</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* 메뉴 */}
                <div className="myinfo-menu">
                    <button
                        className="myinfo-menu-item"
                        onClick={() => setShowChangePassword(!showChangePassword)}
                    >
                        <span>비밀번호 변경</span>
                        <span>›</span>
                    </button>

                    {showChangePassword && (
                        <div className="myinfo-form">
                            <input
                                className="myinfo-input"
                                type="password"
                                placeholder="현재 비밀번호"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                            />
                            <input
                                className="myinfo-input"
                                type="password"
                                placeholder="새 비밀번호"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                            <button
                                className="myinfo-form-button"
                                onClick={handleChangePassword}
                            >
                                변경하기
                            </button>
                        </div>
                    )}

                    <button className="myinfo-menu-item" onClick={handleLogout}>
                        <span>로그아웃</span>
                        <span>›</span>
                    </button>

                    <button
                        className="myinfo-menu-item danger"
                        onClick={() => setShowDeleteAccount(!showDeleteAccount)}
                    >
                        <span>회원탈퇴</span>
                        <span>›</span>
                    </button>

                    {showDeleteAccount && (
                        <div className="myinfo-form">
                            <p className="myinfo-delete-warn">
                                탈퇴하면 모든 대화 기록이 삭제돼요
                            </p>
                            <input
                                className="myinfo-input"
                                type="password"
                                placeholder="비밀번호 확인"
                                value={deletePassword}
                                onChange={(e) => setDeletePassword(e.target.value)}
                            />
                            <button
                                className="myinfo-form-button danger"
                                onClick={handleDeleteAccount}
                            >
                                탈퇴하기
                            </button>
                        </div>
                    )}
                </div>

                {error && <p className="myinfo-error">{error}</p>}
                {success && <p className="myinfo-success">{success}</p>}

            </div>
            <BottomNav active="myinfo"/>
        </div>
    )
}