// 公共路由
export const constantRoutes = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    meta: {
      title: '首页',
      icon: 'HomeFilled',
      affix: true,
      hidden: false
    }
  },
  {
    path: '/profile',
    name: 'Profile',
    meta: {
      title: '个人中心',
      icon: 'UserFilled',
      hidden: false
    }
  }
]

// 管理端路由
export const adminRoutes = [
  {
    path: '/admin',
    name: 'Admin',
    meta: {
      title: '管理端',
      icon: 'Setting',
      hidden: false
    },
    children: [
      {
        path: 'employee',
        name: 'AdminEmployee',
        meta: {
          title: '员工管理',
          icon: 'User',
          hidden: false
        }
      },
      {
        path: 'task',
        name: 'AdminTask',
        meta: {
          title: '任务管理',
          icon: 'List',
          hidden: false
        }
      },
      {
        path: 'task/pending',
        name: 'AdminTaskPending',
        meta: {
          title: '任务审核',
          icon: 'Checked',
          hidden: false
        }
      },
      {
        path: 'product',
        name: 'AdminProduct',
        meta: {
          title: '商品管理',
          icon: 'Goods',
          hidden: false
        }
      },
      {
        path: 'order',
        name: 'AdminOrder',
        meta: {
          title: '订单管理',
          icon: 'ShoppingCart',
          hidden: false
        }
      },
      {
        path: 'points',
        name: 'AdminPoints',
        meta: {
          title: '积分管理',
          icon: 'Coin',
          hidden: false
        }
      },
      {
        path: 'statistics',
        name: 'AdminStatistics',
        meta: {
          title: '数据统计',
          icon: 'DataLine',
          hidden: false
        }
      }
    ]
  }
]

// 用户端路由
export const userRoutes = [
  {
    path: '/user',
    name: 'User',
    meta: {
      title: '用户端',
      icon: 'UserFilled',
      hidden: false
    },
    children: [
      {
        path: 'points',
        name: 'UserPoints',
        meta: {
          title: '我的积分',
          icon: 'Coin',
          hidden: false
        }
      },
      {
        path: 'records',
        name: 'UserRecords',
        meta: {
          title: '积分流水',
          icon: 'List',
          hidden: false
        }
      },
      {
        path: 'tasks',
        name: 'UserTasks',
        meta: {
          title: '任务中心',
          icon: 'Checked',
          hidden: false
        }
      },
      {
        path: 'mall',
        name: 'UserMall',
        meta: {
          title: '福利商城',
          icon: 'Shop',
          hidden: false
        }
      },
      {
        path: 'orders',
        name: 'UserOrders',
        meta: {
          title: '我的订单',
          icon: 'Tickets',
          hidden: false
        }
      }
    ]
  }
]