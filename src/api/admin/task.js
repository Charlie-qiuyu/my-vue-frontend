import request from '@/utils/request'

// 获取任务列表
export function getTaskList(params) {
  return request({
    url: '/admin/task/list',
    method: 'get',
    params
  })
}

// 获取任务详情
export function getTaskDetail(id) {
  return request({
    url: `/admin/task/${id}`,
    method: 'get'
  })
}

// 新增任务
export function addTask(data) {
  return request({
    url: '/admin/task',
    method: 'post',
    data
  })
}

// 修改任务
export function updateTask(data) {
  return request({
    url: '/admin/task',
    method: 'put',
    data
  })
}

// 删除任务
export function deleteTask(id) {
  return request({
    url: `/admin/task/${id}`,
    method: 'delete'
  })
}

// 启用/禁用任务
export function updateTaskStatus(id, status) {
  return request({
    url: `/admin/task/status/${id}`,
    method: 'put',
    params: { status }
  })
}

// api/admin/task.js 添加
export function getPendingTasks(params) {
  return request({
    url: '/admin/task/review/pending',
    method: 'get',
    params
  })
}

export function approveTask(id) {
  return request({
    url: `/admin/task/review/approve/${id}`,
    method: 'put'
  })
}

export function rejectTask(id, data) {
  return request({
    url: `/admin/task/review/reject/${id}`,
    method: 'put',
    data
  })
}