import { create } from 'zustand'

const useAuthStore = create((set) => ({
  token: localStorage.getItem('token') || null,
  pinToken: null,
  user: null,
  showPinModal: false,

  setToken: (token) => {
    localStorage.setItem('token', token)
    set({ token })
  },

  setPinToken: (pinToken) => {
    set({ pinToken, showPinModal: false })
  },

  setUser: (user) => {
    set({ user })
  },

  setShowPinModal: (show) => {
    set({ showPinModal: show })
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ token: null, pinToken: null, user: null, showPinModal: false })
  },
}))

export default useAuthStore