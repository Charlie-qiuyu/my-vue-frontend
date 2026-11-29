import request from '@/utils/request'

// 用户端登录
export function login(data) {
  return request({
    url: '/user/auth/login',
    method: 'post',
    data
  })
}

// 获取用户信息
export function getInfo() {
  return request({
    url: '/user/auth/info',
    method: 'get'
  })
}

// 退出登录
export function logout() {
  return request({
    url: '/user/auth/logout',
    method: 'post'
  })
}

// 用户端修改密码
export function changePassword(data) {
  return request({
    url: '/user/auth/password',
    method: 'put',
    data
  })
}

// 用户端修改个人信息
export function updateProfile(data) {
  return request({
    url: '/user/auth/profile',
    method: 'put',
    data
  })
}

//获取用户端个人信息
export const getProfile = () => {
  return request({
    url: '/user/auth/profile', // 后端接口地址
    method: 'get'
  })
}