import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { 
      title: '登录', 
      requiresAuth: false 
    }
  },
  {
    path: '/',
    component: () => import('@/layouts/index.vue'),
    redirect: '/dashboard',
    meta: { 
      requiresAuth: true 
    },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { 
          title: '首页', 
          icon: 'HomeFilled',
          affix: true
        }
      },
      // 用户端个人中心
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/index.vue'),
        meta: { 
          title: '个人中心', 
          icon: 'UserFilled'
        }
      },
      // 用户端修改密码页面
      {
        path: 'profile/change-password',
        name: 'ChangePassword',
        component: () => import('@/views/profile/ChangePassword.vue'),
        meta: { 
          title: '修改密码',
          requiresAuth: true 
        }
      },
      // 管理端修改密码
      {
        path: 'admin/change-password',
        name: 'AdminChangePassword',
        component: () => import('@/views/admin/ChangePassword.vue'),
        meta: { 
          title: '修改密码',
          requiresAuth: true,
          requiresAdmin: true
        }
      },
      // 管理端路由 - 只有ADMIN能访问
      {
        path: 'admin/employee',
        name: 'AdminEmployee',
        component: () => import('@/views/admin/employee/index.vue'),
        meta: { 
          title: '员工管理', 
          icon: 'User',
          requiresAdmin: true
        }
      },
      {
        path: 'admin/task',
        name: 'AdminTask',
        component: () => import('@/views/admin/task/index.vue'),
        meta: { 
          title: '任务管理', 
          icon: 'List',
          requiresAdmin: true
        }
      },
      {
        path: 'admin/product',
        name: 'AdminProduct',
        component: () => import('@/views/admin/product/index.vue'),
        meta: { 
          title: '商品管理', 
          icon: 'Goods',
          requiresAdmin: true
        }
      },
      {
        path: 'admin/order',
        name: 'AdminOrder',
        component: () => import('@/views/admin/order/index.vue'),
        meta: { 
          title: '订单管理', 
          icon: 'ShoppingCart',
          requiresAdmin: true
        }
      },
      {
        path: 'admin/points',
        name: 'AdminPoints',
        component: () => import('@/views/admin/points/index.vue'),
        meta: { 
          title: '积分管理', 
          icon: 'Coin',
          requiresAdmin: true
        }
      },
      {
        path: 'admin/statistics',
        name: 'AdminStatistics',
        component: () => import('@/views/admin/statistics/index.vue'),
        meta: { 
          title: '数据统计', 
          icon: 'DataLine',
          requiresAdmin: true
        }
      },
      {
        path: 'admin/task/pending',
        name: 'AdminTaskPending',
        component: () => import('@/views/admin/task/PendingTasks.vue'),
        meta: {
          title: '任务审核',
          icon: 'Checked',
          requiresAdmin: true
        }
      },
      // 用户端路由 - 所有用户都能访问
      {
        path: 'user/points',
        name: 'UserPoints',
        component: () => import('@/views/user/points/index.vue'),
        meta: { 
          title: '我的积分', 
          icon: 'Coin'
        }
      },
      {
        path: 'user/records',
        name: 'UserRecords',
        component: () => import('@/views/user/records/index.vue'),
        meta: { 
          title: '积分流水', 
          icon: 'List'
        }
      },
      {
        path: 'user/tasks',
        name: 'UserTasks',
        component: () => import('@/views/user/tasks/index.vue'),
        meta: { 
          title: '任务中心', 
          icon: 'Checked'
        }
      },
      {
        path: 'user/mall',
        name: 'UserMall',
        component: () => import('@/views/user/mall/index.vue'),
        meta: { 
          title: '福利商城', 
          icon: 'Shop'
        }
      },
      {
        path: 'user/orders',
        name: 'UserOrders',
        component: () => import('@/views/user/orders/index.vue'),
        meta: { 
          title: '我的订单', 
          icon: 'Tickets'
        }
      }
    ]
  },
  {
    path: '/403',
    name: '403',
    component: () => import('@/views/error/403.vue'),
    meta: { 
      title: '403',
      requiresAuth: false 
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: '404',
    component: () => import('@/views/error/404.vue'),
    meta: { 
      title: '404',
      requiresAuth: false 
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 加强权限控制
router.beforeEach(async (to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 企业激励系统` : '企业激励系统'

  const userStore = useUserStore()
  const token = localStorage.getItem('token')
  const hasToken = !!token

  if (hasToken) {
    if (to.path === '/login') {
      next({ path: '/' })
    } else {
      // 检查是否需要获取用户信息
      const hasUserInfo = Object.keys(userStore.userInfo).length > 0
      if (!hasUserInfo) {
        try {
          await userStore.getUserInfo()
        } catch (error) {
          await userStore.logout()
          next('/login')
          return
        }
      }
      
      const role = userStore.role || localStorage.getItem('role')
      const clientType = userStore.clientType || localStorage.getItem('clientType')
      
      console.log('路由守卫 - 当前用户角色:', role)
      console.log('路由守卫 - 客户端类型:', clientType)
      console.log('路由守卫 - 目标路径:', to.path)
      
      // 关键：用户端用户不能访问管理端路由
      if (to.path.startsWith('/admin')) {
        // 只有ADMIN角色才能访问管理端
        if (role !== 'ADMIN') {
          console.log('非管理员试图访问管理端，拦截')
          ElMessage.error('只有系统管理员可以访问管理端')
          next('/dashboard')
          return
        }
      }
      
      // 管理端用户不能访问用户端路由（可选）
      if (to.path.startsWith('/user') && role === 'ADMIN') {
        console.log('管理员试图访问用户端，拦截')
        ElMessage.error('管理员不能访问用户端')
        next('/dashboard')
        return
      }
      
      // 检查页面是否需要管理员权限
      if (to.meta.requiresAdmin && role !== 'ADMIN') {
        console.log('页面需要管理员权限，拦截')
        ElMessage.error('无权访问该页面')
        next('/dashboard')
        return
      }
      
      next()
    }
  } else {
    if (to.meta.requiresAuth !== false) {
      next('/login')
    } else {
      next()
    }
  }
})

export default router