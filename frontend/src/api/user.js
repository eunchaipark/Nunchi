import API from './auth'

export const createGuardianCode = () =>
    API.post('/user/guardian/code')

export const connectGuardian = (code) =>
    API.post('/user/guardian/connect', { code })

export const getMyElders = () =>
    API.get('/user/guardian/elders')

export const getMyGuardians = () =>
    API.get('/user/guardian/guardians')