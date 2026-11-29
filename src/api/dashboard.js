import request from '@/utils/request'

/**
 * 获取仪表盘统计数据（根据当前登录用户角色自动返回对应数据）
 * 管理员：返回全站统计
 * 普通员工：返回个人统计
 */
export function getDashboardStats() {
  return request({
    url: '/dashboard/stats',
    method: 'get'
  })
}

/**
 * 获取最近任务（根据角色返回不同数据）
 * 管理员：返回所有待处理任务
 * 普通员工：返回个人最近任务
 */
export function getRecentTasks(params) {
  return request({
    url: '/dashboard/recent-tasks',
    method: 'get',
    params
  })
}

/**
 * 获取最近订单（根据角色返回不同数据）
 * 管理员：返回所有最近订单
 * 普通员工：返回个人最近订单
 */
export function getRecentOrders(params) {
  return request({
    url: '/dashboard/recent-orders',
    method: 'get',
    params
  })
}