import request from '@/utils/request'

// 获取订单列表
export function getOrderList(params) {
  return request({
    url: '/admin/order/list',
    method: 'get',
    params
  })
}

// 获取订单详情
export function getOrderDetail(id) {
  return request({
    url: `/admin/order/${id}`,
    method: 'get'
  })
}

// 更新订单状态
export function updateOrderStatus(id, status) {
  return request({
    url: `/admin/order/deliver/${id}`,
    method: 'put',
    params: { status }
  })
}

// 取消订单
export function cancelOrder(id) {
  return request({
    url: `/admin/order/cancel/${id}`,
    method: 'put'
  })
}

// 导出订单
export function exportOrder(params) {
  return request({
    url: '/admin/order/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}