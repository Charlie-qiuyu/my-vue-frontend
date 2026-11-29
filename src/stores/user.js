import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as adminLogin } from '@/api/admin/employee'
import { login as userLogin } from '@/api/user/auth'
import { getInfo } from '@/api/user/auth'
import { ROLES } from '@/utils/constants'
import { setToken, removeToken, setUserInfo, removeUserInfo, setRole, removeRole, setClientType, removeClientType } from '@/utils/auth'
import router from '@/router'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))
  const role = ref(localStorage.getItem('role') || '')
  const clientType = ref(localStorage.getItem('clientType') || '')

  // 登录
  const login = async (loginData, type = 'admin') => {
    try {
      console.log('开始登录，类型:', type)
      
      let res
      if (type === 'admin') {
        res = await adminLogin(loginData)
      } else {
        res = await userLogin(loginData)
      }
      
      console.log('登录返回数据:', res)
      
      const { token: newToken, ...info } = res.data
      
      // 关键：管理端登录时，只有 ADMIN 角色才能登录成功
      if (type === 'admin' && info.role !== 'ADMIN') {
        console.error('非管理员尝试登录管理端，角色:', info.role)
        throw new Error('只有系统管理员可以登录管理端')
      }
      
      // 用户端登录时，不能是 ADMIN 角色（可选）
      if (type === 'user' && info.role === 'ADMIN') {
        console.error('管理员尝试登录用户端')
        throw new Error('管理员请使用管理端登录')
      }
      
      token.value = newToken
      userInfo.value = info
      role.value = info.role
      clientType.value = type
      
      setToken(newToken)
      setUserInfo(info)
      setRole(info.role)
      setClientType(type)
      
      console.log('登录成功，角色:', info.role, '客户端类型:', type)
      
      return res
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  }

  // 获取用户信息
  const getUserInfo = async () => {
    if (Object.keys(userInfo.value).length > 0) {
      return { data: userInfo.value }
    }
    
    try {
      const res = await getInfo()
      userInfo.value = res.data
      role.value = res.data.role
      setUserInfo(res.data)
      setRole(res.data.role)
      return res
    } catch (error) {
      throw error
    }
  }

// 登出
const logout = async () => {
  token.value = ''
  userInfo.value = {}
  role.value = ''
  clientType.value = ''
  
  removeToken()
  removeUserInfo()
  removeRole()
  removeClientType()
  
  // 额外清除所有 localStorage 中的相关数据
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
  localStorage.removeItem('role')
  localStorage.removeItem('clientType')
  
  router.push('/login')
}

  return {
    token,
    userInfo,
    role,
    clientType,
    login,
    getUserInfo,
    logout
  }
})