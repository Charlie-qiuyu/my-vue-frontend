import request from '@/utils/request'

// 获取商品列表
export function getProductList(params) {
  return request({
    url: '/admin/product/list',
    method: 'get',
    params
  })
}

// 获取商品详情
export function getProductDetail(id) {
  return request({
    url: `/admin/product/${id}`,
    method: 'get'
  })
}

// 新增商品
export function addProduct(data) {
  return request({
    url: '/admin/product',
    method: 'post',
    data
  })
}

// 修改商品
export function updateProduct(data) {
  return request({
    url: '/admin/product',
    method: 'put',
    data
  })
}

// 删除商品
export function deleteProduct(id) {
  return request({
    url: `/admin/product/${id}`,
    method: 'delete'
  })
}

// 上架/下架商品
export function updateProductStatus(id, status) {
  return request({
    url: `/admin/product/status/${id}`,
    method: 'put',
    params: { status }
  })
}

// 更新库存
export function updateStock(id, stock) {
  return request({
    url: `/admin/product/stock/${id}`,
    method: 'put',
    params: { stock }
  })
}