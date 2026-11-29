import request from '@/utils/request'

// 获取积分流水列表
export function getPointsRecordList(params) {
  return request({
    url: '/admin/points/record/list',
    method: 'get',
    params
  })
}

// 手动发放积分
export function grantPoints(data) {
  return request({
    url: '/admin/points/grant',
    method: 'post',
    data
  })
}

// 获取积分统计
export function getPointsStatistics(params) {
  return request({
    url: '/admin/points/statistics',
    method: 'get',
    params
  })
}

// 获取部门积分排名
export function getDepartmentRank(params) {
  return request({
    url: '/admin/points/department-rank',
    method: 'get',
    params
  })
}

// 获取员工积分排名
export function getEmployeeRank(params) {
  return request({
    url: '/admin/points/employee-rank',
    method: 'get',
    params
  })
}