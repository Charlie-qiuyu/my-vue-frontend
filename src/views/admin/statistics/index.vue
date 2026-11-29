<template>
  <div class="statistics-page">
    <div class="page-header">
      <h2>数据统计</h2>
    </div>
    
    <!-- 统计时间筛选 -->
    <div class="time-filter">
      <el-radio-group v-model="timeRange" @change="handleTimeRangeChange">
        <el-radio-button label="week">本周</el-radio-button>
        <el-radio-button label="month">本月</el-radio-button>
        <el-radio-button label="quarter">本季度</el-radio-button>
        <el-radio-button label="year">全年</el-radio-button>
      </el-radio-group>
    </div>
    
    <!-- 核心指标卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="6" v-for="item in coreMetrics" :key="item.title">
        <div class="metric-card" :style="{ background: item.bg }">
          <div class="metric-icon">
            <el-icon :size="32">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-title">{{ item.title }}</div>
            <div class="metric-value">{{ item.value }}</div>
            <div class="metric-trend" v-if="item.trend !== undefined">
              <span :class="{ up: item.trend > 0, down: item.trend < 0 }">
                {{ item.trend > 0 ? '+' : '' }}{{ item.trend }}%
              </span>
              较上期
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="16">
        <div class="chart-card">
          <div class="card-header">
            <h3>积分趋势分析</h3>
          </div>
          <div style="height: 350px">
            <PointsTrendChart :range="timeRange" :is-admin="true" />
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :lg="8">
        <div class="chart-card">
          <div class="card-header">
            <h3>积分来源分布</h3>
          </div>
          <div style="height: 350px" v-loading="sourceLoading">
            <v-chart v-if="sourceData.length > 0" :option="sourceChartOption" autoresize />
            <el-empty v-else description="暂无数据" />
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 排名表格 -->
    <el-row :gutter="20" class="table-row">
      <el-col :xs="24" :lg="12">
        <div class="table-card">
          <div class="card-header">
            <h3>部门积分排名</h3>
          </div>
          <el-table :data="departmentRank" v-loading="deptLoading" border stripe style="width: 100%">
            <el-table-column type="index" label="排名" width="60" align="center" />
            <el-table-column prop="department" label="部门" />
            <el-table-column prop="totalPoints" label="总积分" align="right">
              <template #default="{ row }">
                <span style="color: #E6A23C">{{ row.totalPoints }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="averagePoints" label="人均积分" align="right" />
            <el-table-column prop="employeeCount" label="人数" align="center" />
          </el-table>
        </div>
      </el-col>
      
      <el-col :xs="24" :lg="12">
        <div class="table-card">
          <div class="card-header">
            <h3>员工积分排名</h3>
          </div>
          <el-table :data="employeeRank" v-loading="empLoading" border stripe style="width: 100%">
            <el-table-column type="index" label="排名" width="60" align="center" />
            <el-table-column prop="realName" label="姓名" />
            <el-table-column prop="department" label="部门" />
            <el-table-column prop="pointsBalance" label="当前积分" align="right">
              <template #default="{ row }">
                <span style="color: #E6A23C">{{ row.pointsBalance }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="totalEarned" label="累计获得" align="right" />
          </el-table>
        </div>
      </el-col>
    </el-row>
    
    <!-- 商品兑换统计 -->
    <el-row :gutter="20" class="table-row">
      <el-col :span="24">
        <div class="table-card">
          <div class="card-header">
            <h3>商品兑换统计</h3>
          </div>
          <el-table :data="productStats" v-loading="productLoading" border stripe style="width: 100%">
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column prop="productName" label="商品名称" />
            <el-table-column prop="category" label="分类" width="100" />
            <el-table-column prop="exchangeCount" label="兑换次数" width="100" align="center" />
            <el-table-column prop="totalPoints" label="消耗总积分" align="right">
              <template #default="{ row }">
                <span style="color: #E6A23C">{{ row.totalPoints }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="remainingStock" label="剩余库存" width="100" align="center" />
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { getCoreMetrics, getDepartmentRank, getEmployeeRank, getProductStats, getPointsSourceDistribution } from '@/api/admin/statistics'
import PointsTrendChart from '@/components/charts/PointsTrendChart.vue'

use([
  CanvasRenderer,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

const timeRange = ref('month')
const coreMetrics = ref([])
const departmentRank = ref([])
const employeeRank = ref([])
const productStats = ref([])
const sourceData = ref([])

const deptLoading = ref(false)
const empLoading = ref(false)
const productLoading = ref(false)
const sourceLoading = ref(false)

const sourceChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    textStyle: {
      color: '#606266'
    }
  },
  series: [
    {
      name: '积分来源',
      type: 'pie',
      radius: '50%',
      data: sourceData.value,
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      label: {
        color: '#606266'
      }
    }
  ]
}))

const loadData = async () => {
  try {
    // 加载核心指标
    const metricsRes = await getCoreMetrics({ timeRange: timeRange.value })
    if (metricsRes.data) {
      coreMetrics.value = [
        {
          icon: 'User',
          title: '活跃员工',
          value: metricsRes.data.activeEmployees || 0,
          trend: metricsRes.data.employeeTrend,
          bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        },
        {
          icon: 'Coin',
          title: '总积分发放',
          value: metricsRes.data.totalPoints || 0,
          trend: metricsRes.data.pointsTrend,
          bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
        },
        {
          icon: 'ShoppingCart',
          title: '兑换订单',
          value: metricsRes.data.totalOrders || 0,
          trend: metricsRes.data.orderTrend,
          bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
        },
        {
          icon: 'Present',
          title: '兑换商品数',
          value: metricsRes.data.exchangedProducts || 0,
          trend: metricsRes.data.productTrend,
          bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
        }
      ]
    }
    
    // 加载部门排名
    deptLoading.value = true
    const deptRes = await getDepartmentRank({ timeRange: timeRange.value })
    departmentRank.value = deptRes.data || []
    
    // 加载员工排名
    empLoading.value = true
    const empRes = await getEmployeeRank({ timeRange: timeRange.value, limit: 10 })
    employeeRank.value = empRes.data || []
    
    // 加载商品统计
    productLoading.value = true
    const productRes = await getProductStats({ timeRange: timeRange.value })
    productStats.value = productRes.data || []
    
    // 加载来源分布
    sourceLoading.value = true
    const sourceRes = await getPointsSourceDistribution({ timeRange: timeRange.value })
    sourceData.value = sourceRes.data || []
    
  } catch (error) {
    console.error('加载统计数据失败', error)
  } finally {
    deptLoading.value = false
    empLoading.value = false
    productLoading.value = false
    sourceLoading.value = false
  }
}

const handleTimeRangeChange = () => {
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.statistics-page {
  padding: 20px;
  
  .page-header {
    margin-bottom: 20px;
    
    h2 {
      font-size: 20px;
      font-weight: 500;
      color: var(--text-primary);
    }
  }
  
  .time-filter {
    margin-bottom: 20px;
    background: #fff;
    padding: 16px 20px;
    border-radius: 8px;
  }
  
  .stat-row {
    margin-bottom: 20px;
    
    .metric-card {
      border-radius: 12px;
      padding: 20px;
      color: #fff;
      display: flex;
      align-items: center;
      transition: transform 0.3s;
      
      &:hover {
        transform: translateY(-5px);
      }
      
      .metric-icon {
        margin-right: 16px;
        background: rgba(255, 255, 255, 0.2);
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .metric-info {
        flex: 1;
        
        .metric-title {
          font-size: 14px;
          opacity: 0.9;
          margin-bottom: 4px;
        }
        
        .metric-value {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 4px;
        }
        
        .metric-trend {
          font-size: 12px;
          
          .up {
            color: #ffd04b;
          }
          
          .down {
            color: #f56c6c;
          }
        }
      }
    }
  }
  
  .chart-row {
    margin-bottom: 20px;
    
    .chart-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      
      .card-header {
        margin-bottom: 20px;
        
        h3 {
          font-size: 16px;
          color: var(--text-primary);
          font-weight: 500;
        }
      }
    }
  }
  
  .table-row {
    margin-bottom: 20px;
    
    .table-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      
      .card-header {
        margin-bottom: 20px;
        
        h3 {
          font-size: 16px;
          color: var(--text-primary);
          font-weight: 500;
        }
      }
    }
  }
}
</style>