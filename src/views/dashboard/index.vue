<template>
  <div class="dashboard">
    <div class="welcome-card">
      <div class="welcome-text">
        <h2>欢迎回来，{{ userInfo.realName }}</h2>
        <p>{{ welcomeMessage }}</p>
      </div>
      
      <!-- 当前积分卡片 -->
      <div class="points-card" v-if="!isAdmin">
        <div class="label">当前积分</div>
        <div class="value">{{ currentPoints }}</div>
      </div>
    </div>
    
    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="16">
        <div class="chart-card">
          <div class="card-header">
            <h3>积分趋势</h3>
            <el-radio-group v-model="trendRange" size="small">
              <el-radio-button label="week">本周</el-radio-button>
              <el-radio-button label="month">本月</el-radio-button>
              <el-radio-button label="year">全年</el-radio-button>
            </el-radio-group>
          </div>
          <PointsTrendChart :range="trendRange" :is-admin="isAdmin" />
        </div>
      </el-col>
      
      <el-col :xs="24" :lg="8">
        <div class="chart-card">
          <div class="card-header">
            <h3>{{ isAdmin ? '部门积分排名' : '我在部门中的排名' }}</h3>
          </div>
          <DepartmentRankChart v-if="isAdmin" />
          <UserDepartmentRank v-else />
        </div>
      </el-col>
    </el-row>
    
    <!-- 快捷入口 -->
    <el-row :gutter="20" class="entry-row">
      <el-col :xs="12" :sm="8" :md="6" v-for="item in quickEntries" :key="item.path">
        <div class="entry-card" @click="goToPage(item.path)">
          <div class="entry-icon" :style="{ background: item.bg }">
            <el-icon :size="28">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="entry-title">{{ item.title }}</div>
          <div class="entry-desc">{{ item.desc }}</div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import PointsTrendChart from '@/components/charts/PointsTrendChart.vue'
import DepartmentRankChart from '@/components/charts/DepartmentRankChart.vue'
import UserDepartmentRank from '@/components/charts/UserDepartmentRank.vue'
import { getMyPoints } from '@/api/user/points'
import dayjs from 'dayjs'

const router = useRouter()
const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)
const isAdmin = computed(() => userStore.role === 'ADMIN')

const trendRange = ref('week')
const currentPoints = ref(0)

// 获取当前积分
const fetchCurrentPoints = async () => {
  if (isAdmin.value) return  // 管理员不显示积分
  
  try {
    const res = await getMyPoints()
    if (res.code === 1 && res.data) {
      currentPoints.value = res.data.currentBalance || 0
    }
  } catch (error) {
    console.error('获取当前积分失败', error)
    // 如果接口失败，尝试从 userInfo 获取
    if (userInfo.value?.pointsBalance) {
      currentPoints.value = userInfo.value.pointsBalance
    }
  }
}

const welcomeMessage = computed(() => {
  const hour = dayjs().hour()
  if (hour < 6) return '夜深了，注意休息'
  if (hour < 12) return '上午好，开启元气满满的一天'
  if (hour < 14) return '中午好，记得午休'
  if (hour < 18) return '下午好，继续加油'
  return '晚上好，工作顺利'
})

// 快捷入口配置
const quickEntries = computed(() => {
  if (isAdmin.value) {
    return [
      { title: '员工管理', desc: '查看和管理员工信息', icon: 'User', path: '/admin/employee', bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
      { title: '任务管理', desc: '发布和管理积分任务', icon: 'List', path: '/admin/task', bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
      { title: '商品管理', desc: '管理福利商城商品', icon: 'Goods', path: '/admin/product', bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
      { title: '订单管理', desc: '查看和处理兑换订单', icon: 'ShoppingCart', path: '/admin/order', bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
      { title: '积分管理', desc: '查看积分流水和统计', icon: 'Coin', path: '/admin/points', bg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
      { title: '数据统计', desc: '查看系统统计数据', icon: 'DataLine', path: '/admin/statistics', bg: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' }
    ]
  } else {
    return [
      { title: '我的积分', desc: '查看积分余额和明细', icon: 'Coin', path: '/user/points', bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
      { title: '积分流水', desc: '查看积分变动记录', icon: 'List', path: '/user/records', bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
      { title: '任务中心', desc: '领取和完成任务', icon: 'Checked', path: '/user/tasks', bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
      { title: '福利商城', desc: '兑换心仪商品', icon: 'Shop', path: '/user/mall', bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
      { title: '我的订单', desc: '查看兑换订单状态', icon: 'Tickets', path: '/user/orders', bg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }
    ]
  }
})

const goToPage = (path) => {
  router.push(path)
}

onMounted(() => {
  fetchCurrentPoints()
})
</script>

<style lang="scss" scoped>
.dashboard {
  padding: 20px;
  
  .welcome-card {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 16px;
    padding: 30px;
    margin-bottom: 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #fff;
    
    .welcome-text {
      h2 {
        font-size: 24px;
        margin-bottom: 8px;
        font-weight: 500;
      }
      
      p {
        font-size: 16px;
        opacity: 0.9;
      }
    }
    
    .points-card {
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      padding: 12px 24px;
      border-radius: 12px;
      text-align: center;
      min-width: 120px;
      
      .label {
        font-size: 14px;
        opacity: 0.9;
        display: block;
        margin-bottom: 4px;
      }
      
      .value {
        font-size: 32px;
        font-weight: bold;
      }
    }
  }
  
  .chart-row {
    margin-bottom: 24px;
    
    .chart-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        
        h3 {
          font-size: 16px;
          color: var(--text-primary);
          font-weight: 500;
          margin: 0;
        }
      }
    }
  }
  
  .entry-row {
    .entry-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px 16px;
      margin-bottom: 20px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
      
      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px 0 rgba(0, 0, 0, 0.1);
      }
      
      .entry-icon {
        width: 56px;
        height: 56px;
        margin: 0 auto 12px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
      }
      
      .entry-title {
        font-size: 16px;
        font-weight: 500;
        color: var(--text-primary);
        margin-bottom: 4px;
      }
      
      .entry-desc {
        font-size: 12px;
        color: var(--text-secondary);
      }
    }
  }
}
</style>