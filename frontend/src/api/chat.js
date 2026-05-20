import API from './auth'

export const sendMessage = (message, pinToken, voiceSeconds = 0) =>
  API.post('/chat/', {
    message,
    pin_token: pinToken,
    voice_seconds: voiceSeconds,
  })

export const getChatHistory = (pinToken) =>
  API.get('/chat/history', {
    params: { pin_token: pinToken },
  })