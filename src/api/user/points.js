import request from '@/utils/request'

// 获取我的积分信息
export function getMyPoints() {
  return request({
    url: '/user/points/my',
    method: 'get'
  })
}

// 获取积分流水
export function getPointsRecords(params) {
  return request({
    url: '/user/points/records',
    method: 'get',
    params
  })
}

// 获取用户积分统计
export function getUserPointsStats() {
  return request({
    url: '/user/points/statistics',
    method: 'get'
  })
}

// 获取积分来源分布
export function getPointsSourceDistribution() {
  return request({
    url: '/user/points/source-distribution',
    method: 'get'
  })
}

// 获取积分流水统计（新增）
export const getPointsStatistics = (params) => {
  return request({
    url: '/user/points/records/statistics',
    method: 'get',
    params
  })
}