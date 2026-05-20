import { create } from 'zustand'

const useAuthStore = create((set) => ({
  token: localStorage.getItem('token') || null,
  pinToken: null,
  user: null,

  setToken: (token) => {
    localStorage.setItem('token', token)
    set({ token })
  },

  setPinToken: (pinToken) => {
    set({ pinToken })
  },

  setUser: (user) => {
    set({ user })
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ token: null, pinToken: null, user: null })
  },
}))

export default useAuthStore