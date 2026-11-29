// api/user/task.js
import request from '@/utils/request'

// 获取可领取的任务列表
export function getAvailableTasks(params) {
  return request({
    url: '/user/task/available',
    method: 'get',
    params
  })
}

// 获取我的任务列表
export function getMyTasks(params) {
  return request({
    url: '/user/task/my',
    method: 'get',
    params
  })
}

// 领取任务
export function acceptTask(taskId) {
  return request({
    url: `/user/task/accept/${taskId}`,
    method: 'post'
  })
}

// 提交任务
export function submitTask(userTaskId, data) {
  return request({
    url: `/user/task/submit/${userTaskId}`,
    method: 'post',
    data
  })
}

// 获取任务详情
export function getTaskDetail(id) {
  return request({
    url: `/user/task/detail/${id}`,
    method: 'get'
  })
}

// 取消任务
export function cancelTask(userTaskId) {
  return request({
    url: `/user/task/cancel/${userTaskId}`,
    method: 'put'
  })
}