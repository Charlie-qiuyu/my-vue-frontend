// 角色常量
export const ROLES = {
  EMPLOYEE: 'EMPLOYEE',
  MANAGER: 'MANAGER',
  HR: 'HR',
  ADMIN: 'ADMIN'
}

// 角色映射
export const ROLE_MAP = {
  [ROLES.EMPLOYEE]: { label: '普通员工', type: '' },
  [ROLES.MANAGER]: { label: '部门经理', type: 'success' },
  [ROLES.HR]: { label: 'HR管理员', type: 'warning' },
  [ROLES.ADMIN]: { label: '系统管理员', type: 'danger' }
}

// 状态常量
export const STATUS = {
  ENABLED: 1,
  DISABLED: 0,
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
  UNPAID: 0,
  PAID: 1,
  CANCELLED: 2
}

// 积分来源常量
export const POINTS_SOURCE = {
  TASK: 'TASK',
  INNOVATION: 'INNOVATION',
  OVERTIME: 'OVERTIME',
  TRAINING: 'TRAINING',
  EXCHANGE: 'EXCHANGE',
  MANUAL: 'MANUAL'
}

// 积分类型常量
export const POINTS_TYPE = {
  INCOME: 1,
  EXPENSE: 2
}

// 状态映射
export const STATUS_MAP = {
  [STATUS.ENABLED]: { label: '启用', type: 'success' },
  [STATUS.DISABLED]: { label: '禁用', type: 'info' },
  [STATUS.PENDING]: { label: '待审核', type: 'warning' },
  [STATUS.APPROVED]: { label: '已通过', type: 'success' },
  [STATUS.REJECTED]: { label: '已驳回', type: 'danger' },
  [STATUS.UNPAID]: { label: '待兑换', type: 'warning' },
  [STATUS.PAID]: { label: '已兑换', type: 'success' },
  [STATUS.CANCELLED]: { label: '已取消', type: 'info' }
}

// 积分来源映射（关键：添加这个导出）
export const POINTS_SOURCE_MAP = {
  [POINTS_SOURCE.TASK]: { label: '任务奖励', icon: 'Check' },
  [POINTS_SOURCE.INNOVATION]: { label: '创新奖励', icon: 'LightBulb' },
  [POINTS_SOURCE.OVERTIME]: { label: '加班补贴', icon: 'Timer' },
  [POINTS_SOURCE.TRAINING]: { label: '培训奖励', icon: 'Reading' },
  [POINTS_SOURCE.EXCHANGE]: { label: '积分兑换', icon: 'Present' },
  [POINTS_SOURCE.MANUAL]: { label: '手动调整', icon: 'Edit' }
}

// 任务类型映射
export const TASK_TYPE_MAP = {
  1: { label: '日常任务', type: 'info' },
  2: { label: '临时任务', type: 'warning' },
  3: { label: '创新任务', type: 'success' }
}

// 部门列表
export const DEPARTMENTS = [
  '研发部',
  '产品部',
  '市场部',
  '销售部',
  '人力资源部',
  '财务部',
  '行政部',
  '运营部'
]