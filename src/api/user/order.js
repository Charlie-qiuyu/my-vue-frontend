import request from '@/utils/request'

// 获取我的订单列表
export function getMyOrders(params) {
  return request({
    url: '/user/order/list',
    method: 'get',
    params
  })
}

// 获取订单详情
export function getOrderDetail(id) {
  return request({
    url: `/user/order/${id}`,
    method: 'get'
  })
}

// 取消订单
export function cancelOrder(id) {
  return request({
    url: `/user/order/cancel/${id}`,
    method: 'put'
  })
}

// 确认收货
export function confirmOrder(id) {
  return request({
    url: `/user/order/confirm/${id}`,
    method: 'put'
  })
}