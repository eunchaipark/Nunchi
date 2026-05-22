import axios from 'axios'
import useAuthStore from '../store/authStore'

const API = axios.create({
  baseURL: '/api',
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const detail = error.response?.data?.detail
      console.log('401 detail:', detail)
      if (detail === 'PIN_EXPIRED') {
        useAuthStore.getState().setShowPinModal(true)
      } else {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const register = (email, password, name) =>
  API.post('/auth/register', { email, password, name })

export const login = (email, password) =>
  API.post('/auth/login', { email, password })

export const getMe = () =>
  API.get('/auth/me')

export const setPin = (pin) =>
  API.post('/auth/pin', { pin })

export const verifyPin = (pin) =>
  API.post('/auth/pin/verify', { pin })

export const changePassword = (current_password, new_password) =>
  API.patch('/auth/me/password', { current_password, new_password })

export const deleteAccount = (password) =>
  API.delete('/auth/me', { data: { password } })

export const checkEmail = (email) =>
  API.post('/auth/email/check', { email })

export const sendVerificationCode = (email) =>
  API.post('/auth/email/send-code', { email })

export const verifyEmailCode = (email, code) =>
  API.post('/auth/email/verify-code', { email, code })


export default API