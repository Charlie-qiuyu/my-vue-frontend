import request from '@/utils/request'

// 获取待审核任务列表
export function getPendingTasks(params) {
  return request({
    url: '/admin/task/review/pending',
    method: 'get',
    params
  })
}

// 审核通过
export function approveTask(id) {
  return request({
    url: `/admin/task/review/approve/${id}`,
    method: 'put'
  })
}

// 审核驳回
export function rejectTask(id, data) {
  return request({
    url: `/admin/task/review/reject/${id}`,
    method: 'put',
    data
  })
}