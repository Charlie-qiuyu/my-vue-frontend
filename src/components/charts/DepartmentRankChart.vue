<template>
  <div class="chart-container" ref="chartRef" v-loading="loading"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { getDepartmentRank as getAdminDepartmentRank } from '@/api/admin/statistics'
import { getUserDepartmentRank } from '@/api/user/statistics'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const isAdmin = userStore.role === 'ADMIN'

const chartRef = ref(null)
const loading = ref(false)
let chart = null

const loadData = async () => {
  loading.value = true
  try {
    let res
    if (isAdmin) {
      // 管理员调用管理端接口
      res = await getAdminDepartmentRank({ timeRange: 'month' })
    } else {
      // 普通员工调用用户端接口（可能返回个人部门排名或空数据）
      res = await getUserDepartmentRank()
    }
    
    if (res.data && res.data.length > 0) {
      initChart(res.data)
    } else {
      if (chart) {
        chart.clear()
      }
    }
  } catch (error) {
    console.error('加载部门排名失败', error)
  } finally {
    loading.value = false
  }
}

const initChart = (data) => {
  if (!chartRef.value) return
  
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: '{b}<br/>总积分: {c}'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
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
    yAxis: {
      type: 'category',
      data: data.map(item => item.department),
      axisLabel: {
        color: '#909399'
      },
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      }
    },
    series: [
      {
        name: '部门积分',
        type: 'bar',
        data: data.map(item => item.totalPoints),
        barWidth: 20,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#409EFF' },
            { offset: 1, color: '#67C23A' }
          ]),
          borderRadius: [0, 4, 4, 0]
        },
        label: {
          show: true,
          position: 'right',
          color: '#606266',
          fontSize: 12,
          formatter: (params) => {
            return params.value
          }
        }
      }
    ]
  }
  
  chart.setOption(option)
}

const handleResize = () => {
  chart?.resize()
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
})
</script>

<style lang="scss" scoped>
.chart-container {
  width: 100%;
  height: 300px;
}
</style>