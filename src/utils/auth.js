const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'
const ROLE_KEY = 'role'
const CLIENT_TYPE_KEY = 'clientType'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function getUserInfo() {
  const userInfo = localStorage.getItem(USER_INFO_KEY)
  return userInfo ? JSON.parse(userInfo) : null
}

export function setUserInfo(userInfo) {
  localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo))
}

export function removeUserInfo() {
  localStorage.removeItem(USER_INFO_KEY)
}

export function getRole() {
  return localStorage.getItem(ROLE_KEY)
}

export function setRole(role) {
  localStorage.setItem(ROLE_KEY, role)
}

export function removeRole() {
  localStorage.removeItem(ROLE_KEY)
}

export function getClientType() {
  return localStorage.getItem(CLIENT_TYPE_KEY)
}

export function setClientType(type) {
  localStorage.setItem(CLIENT_TYPE_KEY, type)
}

export function removeClientType() {
  localStorage.removeItem(CLIENT_TYPE_KEY)
}

export function clearAuth() {
  removeToken()
  removeUserInfo()
  removeRole()
  removeClientType()
}