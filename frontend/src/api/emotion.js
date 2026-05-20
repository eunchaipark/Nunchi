import API from './auth'

export const getDailyEmotion = (userId, date) =>
    API.get(`/emotion/${userId}/daily`, {
        params: {target_date: date},
    })

export const getRisk = (userId) =>
    API.get(`/emotion/${userId}/risk`)

export const getEmotionRange = (userId, startDate, endDate) =>
    API.get(`/emotion/${userId}/range`, {
        params: {start_date: startDate, end_date: endDate}
    })


export const getRecentDay = (userId) =>
    API.get(`/emotion/${userId}/recent`)

export const getWeeklySummary = (userId) =>
    API.get(`/emotion/${userId}/weekly-summary`)