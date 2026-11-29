import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import router from '@/router'
import { useUserStore } from '@/stores/user'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    NProgress.start()
    
    // 从localStorage获取token和客户端类型
    const token = localStorage.getItem('token')
    const clientType = localStorage.getItem('clientType') // 'admin' 或 'user'
    
    console.log('===== 请求调试 =====')
    console.log('请求URL:', config.url)
    console.log('请求方法:', config.method)
    console.log('从localStorage获取的token:', token)
    console.log('客户端类型:', clientType)
    
    if (token) {
      // 根据客户端类型设置不同的header名称
      if (clientType === 'admin') {
        // 管理端使用 'token'
        config.headers['token'] = token
        console.log('管理端请求，设置header[token]:', token)
      } else {
        // 用户端使用 'authentication'
        config.headers['authentication'] = token
        console.log('用户端请求，设置header[authentication]:', token)
      }
      console.log('最终的请求头:', config.headers)
    } else {
      console.warn('没有找到token')
    }
    
    return config
  },
  error => {
    NProgress.done()
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    NProgress.done()
    
    console.log('===== 响应调试 =====')
    console.log('响应状态:', response.status)
    console.log('响应数据:', response.data)
    
    const res = response.data
    
    if (res.code === 1) {
      return res
    } else {
      ElMessage.error(res.msg || '请求失败')
      return Promise.reject(new Error(res.msg || '请求失败'))
    }
  },
  error => {
    NProgress.done()
                         
    console.log('===== 错误响应 =====')
    console.log('错误状态:', error.response?.status)
    console.log('错误数据:', error.response?.data)
    console.log('错误配置:', error.config)
    
    if (error.response) {
      const { status } = error.response
      
      if (status === 401) {
        // 避免重复弹窗：检查是否已经在登录页
        if (router.currentRoute.value.path !== '/login') {
          // 清除所有本地存储
          localStorage.clear()
          
          ElMessageBox.confirm('登录已过期，请重新登录', '提示', {
            confirmButtonText: '重新登录',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            router.push('/login')
          }).catch(() => {
            router.push('/login')
          })
        }
      } else {
        ElMessage.error(error.response.data?.msg || '服务器错误')
      }
    } else {
      ElMessage.error('网络错误，请检查网络连接')
    }
    
    return Promise.reject(error)
  }
)

export default request
