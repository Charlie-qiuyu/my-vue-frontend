<template>
  <div class="points-page">
    <!-- 积分卡片 -->
    <el-row :gutter="20">
      <el-col :xs="24" :sm="12" :md="6" v-for="item in pointsCards" :key="item.title">
        <div class="points-card" :style="{ background: item.bg }">
          <div class="points-icon">
            <el-icon :size="32">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="points-info">
            <div class="points-title">{{ item.title }}</div>
            <div class="points-value">{{ item.value }}</div>
            <div class="points-desc">{{ item.desc }}</div>
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 积分趋势 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <div class="chart-card">
          <div class="card-header">
            <h3>近30天积分趋势</h3>
            <el-radio-group v-model="chartType" size="small">
              <el-radio-button label="line">折线图</el-radio-button>
              <el-radio-button label="bar">柱状图</el-radio-button>
            </el-radio-group>
          </div>
          <PointsTrendChart :range="'month'" :type="chartType" :is-admin="false" />
        </div>
      </el-col>
    </el-row>
    
    <!-- 积分来源分布 - 使用原生 ECharts -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="12">
        <div class="chart-card">
          <div class="card-header">
            <h3>积分来源分布</h3>
          </div>
          <div style="height: 300px; position: relative;" v-loading="sourceLoading">
            <div ref="sourceChartRef" style="width: 100%; height: 100%;"></div>
            <el-empty v-if="!sourceLoading && sourceChartData.length === 0" description="暂无数据" />
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 最近积分流水 -->
    <div class="records-card">
      <div class="card-header">
        <h3>最近积分流水</h3>
        <el-button type="primary" link @click="$router.push('/user/records')">
          查看全部
        </el-button>
      </div>
      
      <el-timeline v-loading="recordsLoading">
        <el-timeline-item
          v-for="record in recentRecords"
          :key="record.id"
          :type="record.type === 1 ? 'success' : 'danger'"
          :timestamp="record.createTime"
        >
          <div class="timeline-content">
            <div class="record-info">
              <span class="record-desc">{{ record.description }}</span>
              <span class="record-source">{{ getSourceLabel(record.sourceType) }}</span>
            </div>
            <div class="record-points" :class="{ income: record.type === 1, expense: record.type === 2 }">
              {{ record.type === 1 ? '+' : '-' }}{{ record.points }}
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { 
  getPointsRecords, 
  getUserPointsStats, 
  getPointsSourceDistribution 
} from '@/api/user/points'
import { POINTS_SOURCE_MAP } from '@/utils/constants'
import PointsTrendChart from '@/components/charts/PointsTrendChart.vue'

const chartType = ref('line')
const sourceLoading = ref(false)
const recordsLoading = ref(false)
const sourceChartData = ref([])
const sourceChartRef = ref(null)

// 图表实例
let sourceChart = null
let resizeObserver = null

const pointsCards = ref([
  {
    icon: 'Coin',
    title: '当前积分',
    value: 0,
    desc: '可用积分余额',
    bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    icon: 'TrendCharts',
    title: '累计获得',
    value: 0,
    desc: '历史累计获得积分',
    bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    icon: 'ShoppingCart',
    title: '累计消费',
    value: 0,
    desc: '历史累计消费积分',
    bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    icon: 'Medal',
    title: '当前排名',
    value: 0,
    desc: '部门积分排名',
    bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
])

const recentRecords = ref([])

// 转换数据格式
const formatSourceData = (data) => {
  if (!data || !Array.isArray(data)) return []
  
  return data.map(item => ({
    name: POINTS_SOURCE_MAP[item.sourceType]?.label || item.sourceType,
    value: item.totalPoints
  }))
}

const getSourceLabel = (sourceType) => {
  return POINTS_SOURCE_MAP[sourceType]?.label || sourceType
}

// 初始化来源分布图表
const initSourceChart = () => {
  if (!sourceChartRef.value) return
  
  // 如果已存在实例，先销毁
  if (sourceChart) {
    sourceChart.dispose()
  }
  
  sourceChart = echarts.init(sourceChartRef.value)
  
  const option = {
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
        data: formatSourceData(sourceChartData.value),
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
  }
  
  sourceChart.setOption(option)
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
}

// 更新图表数据
const updateSourceChart = () => {
  if (!sourceChart) {
    initSourceChart()
    return
  }
  
  sourceChart.setOption({
    series: [{
      data: formatSourceData(sourceChartData.value)
    }]
  })
}

// 窗口大小变化处理
const handleResize = () => {
  if (sourceChart) {
    sourceChart.resize()
  }
}

// 加载来源分布
const loadSourceDistribution = async () => {
  sourceLoading.value = true
  try {
    const res = await getPointsSourceDistribution()
    console.log('原始数据:', res.data)
    sourceChartData.value = res.data || []
    
    // 等待 DOM 更新后更新图表
    await nextTick()
    updateSourceChart()
  } catch (error) {
    console.error('加载来源分布失败', error)
  } finally {
    sourceLoading.value = false
  }
}

// 加载所有数据
const loadData = async () => {
  try {
    // 加载积分统计
    const statsRes = await getUserPointsStats()
    if (statsRes.data) {
      pointsCards.value[0].value = statsRes.data.currentBalance || 0
      pointsCards.value[1].value = statsRes.data.totalEarned || 0
      pointsCards.value[2].value = statsRes.data.totalSpent || 0
      pointsCards.value[3].value = statsRes.data.rank || 0
    }
    
    // 加载最近流水
    recordsLoading.value = true
    const recordsRes = await getPointsRecords({ pageSize: 5 })
    recentRecords.value = recordsRes.data?.records || []
    recordsLoading.value = false
    
    // 加载来源分布
    await loadSourceDistribution()
    
  } catch (error) {
    console.error('加载数据失败', error)
    recordsLoading.value = false
  }
}

// 监听 chartType 变化
watch(() => chartType.value, () => {
  // 如果需要响应图表类型变化，可以在这里添加逻辑
})

// 监听 sourceChartData 变化，更新图表
watch(() => sourceChartData.value, async () => {
  await nextTick()
  updateSourceChart()
}, { deep: true })

// 使用 nextTick 确保 DOM 已渲染
onMounted(async () => {
  await nextTick()
  await loadData()
  initSourceChart()
})

// 组件销毁时清理
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (sourceChart) {
    sourceChart.dispose()
    sourceChart = null
  }
})
</script>

<style lang="scss" scoped>
.points-page {
  padding: 20px;
  
  .points-card {
    border-radius: 12px;
    padding: 24px;
    color: #fff;
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    transition: transform 0.3s;
    
    &:hover {
      transform: translateY(-5px);
    }
    
    .points-icon {
      margin-right: 20px;
      background: rgba(255, 255, 255, 0.2);
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .points-info {
      flex: 1;
      
      .points-title {
        font-size: 14px;
        opacity: 0.9;
        margin-bottom: 4px;
      }
      
      .points-value {
        font-size: 28px;
        font-weight: bold;
        margin-bottom: 4px;
      }
      
      .points-desc {
        font-size: 12px;
        opacity: 0.8;
      }
    }
  }
  
  .chart-row {
    margin-bottom: 20px;
  }
  
  .chart-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      
      h3 {
        font-size: 16px;
        color: var(--text-primary);
        font-weight: 500;
      }
    }
  }
  
  .records-card {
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
      }
    }
    
    .timeline-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .record-info {
        .record-desc {
          font-size: 14px;
          color: var(--text-primary);
          margin-right: 8px;
        }
        
        .record-source {
          font-size: 12px;
          color: var(--text-secondary);
          background: var(--bg-color);
          padding: 2px 6px;
          border-radius: 4px;
        }
      }
      
      .record-points {
        font-weight: bold;
        
        &.income {
          color: var(--success-color);
        }
        
        &.expense {
          color: var(--danger-color);
        }
      }
    }
  }
}
</style>