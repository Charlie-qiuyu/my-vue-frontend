import request from '@/utils/request'

// 获取核心指标
export function getCoreMetrics(params) {
  return request({
    url: '/admin/statistics/core-metrics',
    method: 'get',
    params
  })
}

// 获取积分趋势
export function getPointsTrend(params) {
  return request({
    url: '/admin/statistics/points-trend',
    method: 'get',
    params
  })
}

// 获取积分来源分布
export function getPointsSourceDistribution(params) {
  return request({
    url: '/admin/statistics/source-distribution',
    method: 'get',
    params
  })
}

// 获取部门排名
export function getDepartmentRank(params) {
  return request({
    url: '/admin/statistics/department-rank',
    method: 'get',
    params
  })
}

// 获取员工排名
export function getEmployeeRank(params) {
  return request({
    url: '/admin/statistics/employee-rank',
    method: 'get',
    params
  })
}

// 获取商品兑换统计
export function getProductStats(params) {
  return request({
    url: '/admin/statistics/product-stats',
    method: 'get',
    params
  })
}