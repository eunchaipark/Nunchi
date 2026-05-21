import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PinPage from './pages/PinPage'
import MainPage from './pages/MainPage'
import RecordPage from './pages/RecordPage'
import MyInfoPage from './pages/MyInfoPage'
import PinModal from './components/PinModal'

function PrivateRoute({ children }) {
  const token = useAuthStore((state) => state.token)
  return token ? children : <Navigate to="/login" />
}

function PinRoute({ children }) {
  const pinToken = useAuthStore((state) => state.pinToken)
  return pinToken ? children : <Navigate to="/pin" />
}

function App() {
  const showPinModal = useAuthStore((state) => state.showPinModal)
  return (
    <BrowserRouter>
      {showPinModal && <PinModal />}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/pin" element={
          <PrivateRoute>
            <PinPage />
          </PrivateRoute>
        } />

        <Route path="/" element={
          <PrivateRoute>
            <PinRoute>
              <MainPage />
            </PinRoute>
          </PrivateRoute>
        } />

        <Route path="/record" element={
          <PrivateRoute>
            <PinRoute>
              <RecordPage />
            </PinRoute>
          </PrivateRoute>
        } />

        <Route path="/myinfo" element={
          <PrivateRoute>
            <PinRoute>
              <MyInfoPage />
            </PinRoute>
          </PrivateRoute>
        } />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App