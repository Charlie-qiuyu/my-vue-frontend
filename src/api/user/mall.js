import request from '@/utils/request'

// 获取商品列表
export function getProductList(params) {
  return request({
    url: '/user/mall/list',
    method: 'get',
    params
  })
}

// 获取商品详情
export function getProductDetail(id) {
  return request({
    url: `/user/mall/${id}`,
    method: 'get'
  })
}

// 兑换商品
export function exchangeProduct(data) {
  return request({
    url: '/user/mall/exchange',
    method: 'post',
    data
  })
}

// 获取商品分类
export function getCategories() {
  return request({
    url: '/user/mall/categories',
    method: 'get'
  })
}