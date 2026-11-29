<template>
  <div class="records-page">
    <div class="page-header">
      <h2>积分流水</h2>
    </div>
    
    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
      />
      
      <el-select v-model="queryParams.type" placeholder="流水类型" clearable>
        <el-option label="全部" :value="null" />
        <el-option label="收入" :value="1" />
        <el-option label="支出" :value="2" />
      </el-select>
      
      <el-select v-model="queryParams.sourceType" placeholder="来源类型" clearable filterable>
        <el-option label="全部" :value="null" />
        <el-option
          v-for="(item, key) in POINTS_SOURCE_MAP"
          :key="key"
          :label="item.label"
          :value="key"
        />
      </el-select>
      
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="8">
        <div class="stat-card">
          <div class="stat-label">本期收入</div>
          <div class="stat-value income">+{{ statistics.income }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="8">
        <div class="stat-card">
          <div class="stat-label">本期支出</div>
          <div class="stat-value expense">-{{ statistics.expense }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="8">
        <div class="stat-card">
          <div class="stat-label">净变动</div>
          <div class="stat-value" :class="statistics.net >= 0 ? 'income' : 'expense'">
            {{ statistics.net >= 0 ? '+' : '' }}{{ statistics.net }}
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 流水列表 -->
    <el-timeline class="records-timeline">
      <template v-if="!loading && tableData.length > 0">
        <el-timeline-item
          v-for="record in tableData"
          :key="record.id"
          :type="record.type === 1 ? 'success' : 'danger'"
          :timestamp="record.createTime"
          placement="top"
        >
          <div class="record-item">
            <div class="record-left">
              <div class="record-desc">{{ record.description }}</div>
              <div class="record-meta">
                <span class="record-source">{{ getSourceLabel(record.sourceType) }}</span>
                <span class="record-balance">余额: {{ record.balanceAfter }}</span>
              </div>
            </div>
            <div class="record-right">
              <span class="record-points" :class="{ income: record.type === 1, expense: record.type === 2 }">
                {{ record.type === 1 ? '+' : '-' }}{{ record.points }}
              </span>
            </div>
          </div>
        </el-timeline-item>
      </template>
    </el-timeline>
    
    <!-- 加载骨架屏 -->
    <div v-if="loading" class="skeleton-wrapper">
      <el-skeleton :rows="5" animated />
    </div>
    
    <!-- 空状态 -->
    <el-empty v-if="!loading && tableData.length === 0" description="暂无积分流水" />
    
    <!-- 分页 -->
    <div v-if="!loading && tableData.length > 0" class="pagination">
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { getPointsRecords, getPointsStatistics } from '@/api/user/points'
import { POINTS_SOURCE_MAP } from '@/utils/constants'
import dayjs from 'dayjs'

const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const dateRange = ref([])

const statistics = ref({
  income: 0,
  expense: 0,
  net: 0
})

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  type: null,
  sourceType: null,
  startTime: '',
  endTime: ''
})

const getSourceLabel = (sourceType) => {
  // 处理字符串类型的sourceType
  if (typeof sourceType === 'string') {
    // 字符串映射表
    const stringToNumberMap = {
      'SIGN': 1,
      'EXCHANGE': 2,
      'TASK': 3,
      'ADMIN_GRANT': 4,
      'DAILY_LOGIN': 5,
      'SHARE': 6
    }
    const mappedType = stringToNumberMap[sourceType]
    if (mappedType && POINTS_SOURCE_MAP[mappedType]) {
      return POINTS_SOURCE_MAP[mappedType].label
    }
    return sourceType.toLowerCase().replace(/_/g, ' ')
  }
  return POINTS_SOURCE_MAP[sourceType]?.label || sourceType
}

const loadData = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params = {
      page: queryParams.page,
      pageSize: queryParams.pageSize,
      type: queryParams.type,
      sourceType: queryParams.sourceType,
      startTime: queryParams.startTime,
      endTime: queryParams.endTime
    }
    
    // 并行请求流水列表和统计数据
    const [recordsRes, statsRes] = await Promise.all([
      getPointsRecords(params),
      getPointsStatistics({
        type: queryParams.type,
        sourceType: queryParams.sourceType,
        startTime: queryParams.startTime,
        endTime: queryParams.endTime
      })
    ])
    
    tableData.value = recordsRes.data?.records || []
    total.value = recordsRes.data?.total || 0
    
    // 设置统计数据
    if (statsRes.data) {
      statistics.value = {
        income: statsRes.data.income || 0,
        expense: statsRes.data.expense || 0,
        net: statsRes.data.net || 0
      }
    } else {
      // 降级方案：前端计算
      let income = 0
      let expense = 0
      tableData.value.forEach(record => {
        if (record.type === 1) {
          income += record.points
        } else if (record.type === 2) {
          expense += record.points
        }
      })
      statistics.value = {
        income,
        expense,
        net: income - expense
      }
    }
  } catch (error) {
    console.error('加载积分流水失败', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (dateRange.value && dateRange.value.length === 2) {
    queryParams.startTime = dateRange.value[0]
    queryParams.endTime = dateRange.value[1]
  } else {
    queryParams.startTime = ''
    queryParams.endTime = ''
  }
  queryParams.page = 1
  loadData()
}

const handleReset = () => {
  dateRange.value = []
  queryParams.type = null
  queryParams.sourceType = null
  queryParams.startTime = ''
  queryParams.endTime = ''
  queryParams.page = 1
  loadData()
}

const handleSizeChange = (val) => {
  queryParams.pageSize = val
  queryParams.page = 1
  loadData()
}

const handleCurrentChange = (val) => {
  queryParams.page = val
  loadData()
}

// 监听日期范围变化
watch(dateRange, (newVal) => {
  if (!newVal || newVal.length !== 2) {
    queryParams.startTime = ''
    queryParams.endTime = ''
  }
})

onMounted(() => {
  // 默认显示最近30天
  const end = dayjs()
  const start = dayjs().subtract(30, 'day')
  dateRange.value = [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')]
  queryParams.startTime = dateRange.value[0]
  queryParams.endTime = dateRange.value[1]
  loadData()
})
</script>

<style lang="scss" scoped>
.records-page {
  padding: 20px;
  
  .page-header {
    margin-bottom: 20px;
    
    h2 {
      font-size: 20px;
      font-weight: 500;
      color: var(--text-primary);
    }
  }
  
  .filter-bar {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 20px;
  }
  
  .stat-row {
    margin-bottom: 30px;
    
    .stat-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      
      .stat-label {
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 8px;
      }
      
      .stat-value {
        font-size: 28px;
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
  
  .records-timeline {
    background: #fff;
    border-radius: 12px;
    padding: 20px 30px;
    margin-bottom: 20px;
    min-height: 400px;
    
    .record-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      
      .record-left {
        flex: 1;
        
        .record-desc {
          font-size: 15px;
          color: var(--text-primary);
          margin-bottom: 4px;
        }
        
        .record-meta {
          display: flex;
          gap: 12px;
          font-size: 12px;
          
          .record-source {
            color: var(--primary-color);
            background: rgba(64, 158, 255, 0.1);
            padding: 2px 8px;
            border-radius: 4px;
          }
          
          .record-balance {
            color: var(--text-secondary);
          }
        }
      }
      
      .record-right {
        .record-points {
          font-size: 18px;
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
  
  .skeleton-wrapper {
    background: #fff;
    border-radius: 12px;
    padding: 20px 30px;
    margin-bottom: 20px;
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

@media (max-width: 768px) {
  .records-page {
    padding: 12px;
    
    .filter-bar {
      gap: 8px;
      
      .el-date-picker {
        width: 100%;
      }
      
      .el-select {
        flex: 1;
      }
    }
    
    .stat-row {
      margin-bottom: 20px;
      
      .stat-card {
        padding: 12px;
        
        .stat-value {
          font-size: 22px;
        }
      }
    }
    
    .records-timeline {
      padding: 12px 16px;
      
      .record-item {
        flex-direction: column;
        align-items: flex-start;
        
        .record-left {
          margin-bottom: 8px;
        }
        
        .record-right {
          align-self: flex-end;
        }
      }
    }
  }
}
</style>