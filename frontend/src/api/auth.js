import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8000',
})

// 요청마다 토큰 자동 첨부
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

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

export default API