<template>
  <div class="chart-container" ref="chartRef" v-loading="loading"></div>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { getPointsTrend as getAdminPointsTrend } from '@/api/admin/statistics'
import { getUserPointsTrend } from '@/api/user/statistics'

const props = defineProps({
  range: {
    type: String,
    default: 'week'
  },
  type: {
    type: String,
    default: 'line'
  },
  isAdmin: {
    type: Boolean,
    default: false
  }
})

const chartRef = ref(null)
const loading = ref(false)
let chart = null
let debounceTimer = null
let currentRequestId = 0

// 防抖加载数据
const loadData = () => {
  // 清除之前的定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  debounceTimer = setTimeout(async () => {
    const requestId = ++currentRequestId
    
    loading.value = true
    try {
      let res
      if (props.isAdmin) {
        res = await getAdminPointsTrend({ range: props.range })
      } else {
        res = await getUserPointsTrend({ range: props.range })
      }
      
      // 只处理最新的请求
      if (requestId !== currentRequestId) return
      
      if (res.data) {
        initChart(res.data)
      } else {
        if (chart) {
          chart.clear()
        }
      }
    } catch (error) {
      if (requestId === currentRequestId) {
        console.error('加载趋势数据失败', error)
      }
    } finally {
      if (requestId === currentRequestId) {
        loading.value = false
      }
    }
  }, 200) // 200ms 防抖延迟
}

const initChart = (data) => {
  if (!chartRef.value) return
  
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  
  // 确保数据存在
  const dates = data.dates || []
  const incomeData = data.incomeData || []
  const expenseData = data.expenseData || []
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['获得积分', '消耗积分'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        color: '#909399'
      },
      axisLine: {
        lineStyle: {
          color: '#DCDFE6'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '积分',
      nameTextStyle: {
        color: '#909399'
      },
      axisLabel: {
        color: '#909399'
      },
      splitLine: {
        lineStyle: {
          color: '#EBEEF5',
          type: 'dashed'
        }
      }
    },
    series: [
      {
        name: '获得积分',
        type: props.type,
        data: incomeData,
        itemStyle: {
          color: '#67C23A'
        },
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        areaStyle: props.type === 'line' ? {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.1)' }
          ])
        } : undefined
      },
      {
        name: '消耗积分',
        type: props.type,
        data: expenseData,
        itemStyle: {
          color: '#F56C6C'
        },
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        areaStyle: props.type === 'line' ? {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 108, 108, 0.3)' },
            { offset: 1, color: 'rgba(245, 108, 108, 0.1)' }
          ])
        } : undefined
      }
    ]
  }
  
  chart.setOption(option, true) // 第二个参数 true 表示不合并，直接替换
}

const handleResize = () => {
  chart?.resize()
}

// 监听 props 变化，使用防抖
watch(() => [props.range, props.type], () => {
  loadData()
}, { flush: 'post' })

// 监听组件销毁，清理定时器
onBeforeUnmount(() => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
})

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.chart-container {
  width: 100%;
  height: 300px;
}
</style>