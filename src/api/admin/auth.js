import request from '@/utils/request'

// 管理端获取个人信息
export function getProfile() {
  return request({
    url: '/admin/auth/profile',
    method: 'get'
  })
}

// 管理端修改个人信息
export function updateProfile(data) {
  return request({
    url: '/admin/auth/profile',
    method: 'put',
    data
  })
}

// 管理端修改密码
export function changePassword(data) {
  return request({
    url: '/admin/auth/password',
    method: 'put',
    data
  })
}