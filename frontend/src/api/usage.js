import API from './auth'

export const getUsage = () =>
  API.get('/usage/')