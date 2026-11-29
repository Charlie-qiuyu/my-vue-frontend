import request from '@/utils/request'

// 获取用户积分趋势
export function getUserPointsTrend(params) {
  return request({
    url: '/user/statistics/points-trend',
    method: 'get',
    params
  })
}

// 获取积分来源分布
export function getPointsSourceDistribution(params) {
  return request({
    url: '/user/statistics/source-distribution',
    method: 'get',
    params
  })
}

// 获取积分支出分布
export function getPointsExpenseDistribution(params) {
  return request({
    url: '/user/statistics/expense-distribution',
    method: 'get',
    params
  })
}

// 获取用户部门排名（新增）
export function getUserDepartmentRank() {
  return request({
    url: '/user/statistics/department-rank',
    method: 'get'
  })
}