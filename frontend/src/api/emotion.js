import API from './auth'

export const getDailyEmotion = (userId, date) =>
  API.get(`/emotion/${userId}/daily`, {
    params: { target_date: date },
  })

export const getRisk = (userId) =>
  API.get(`/emotion/${userId}/risk`)