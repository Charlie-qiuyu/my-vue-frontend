import request from '@/utils/request'

// 员工登录
export function login(data) {
  return request({
    url: '/admin/employee/login',
    method: 'post',
    data
  })
}

// 获取员工列表
export function getEmployeeList(params) {
  return request({
    url: '/admin/employee/list',
    method: 'get',
    params
  })
}

// 搜索员工（用于积分发放对话框）
export function searchEmployees(params) {
  return request({
    url: '/admin/employee/search',
    method: 'get',
    params
  })
}

// 获取员工详情
export function getEmployeeDetail(id) {
  return request({
    url: `/admin/employee/${id}`,
    method: 'get'
  })
}

// 新增员工
export function addEmployee(data) {
  return request({
    url: '/admin/employee',
    method: 'post',
    data
  })
}

// 修改员工
export function updateEmployee(data) {
  return request({
    url: '/admin/employee/update',
    method: 'put',
    data
  })
}

// 删除员工
export function deleteEmployee(id) {
  return request({
    url: `/admin/employee/${id}`,
    method: 'delete'
  })
}

// 启用/禁用员工
export function updateEmployeeStatus(id, status) {
  return request({
    url: `/admin/employee/status/${id}`,
    method: 'put',
    params: { status }
  })
}

// 重置密码
export function resetPassword(id) {
  return request({
    url: `/admin/employee/reset-password/${id}`,
    method: 'put'
  })
}