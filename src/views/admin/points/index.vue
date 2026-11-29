<template>
  <div class="page-container">
    <div class="page-header">
      <h2>积分管理</h2>
      <el-button type="primary" @click="handleGrant">
        <el-icon><Plus /></el-icon>手动发放积分
      </el-button>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="8">
        <div class="stat-card">
          <div class="stat-label">总发放积分</div>
          <div class="stat-value">{{ statistics.totalGranted || 0 }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="8">
        <div class="stat-card">
          <div class="stat-label">总消耗积分</div>
          <div class="stat-value">{{ statistics.totalConsumed || 0 }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="8">
        <div class="stat-card">
          <div class="stat-label">当前总积分</div>
          <div class="stat-value">{{ statistics.totalBalance || 0 }}</div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-input
        v-model="queryParams.keyword"
        placeholder="员工姓名/工号"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select v-model="queryParams.sourceType" placeholder="来源类型" clearable>
        <el-option label="任务奖励" value="TASK" />
        <el-option label="创新奖励" value="INNOVATION" />
        <el-option label="加班补贴" value="OVERTIME" />
        <el-option label="培训奖励" value="TRAINING" />
        <el-option label="积分兑换" value="EXCHANGE" />
        <el-option label="手动调整" value="MANUAL" />
      </el-select>
      
      <el-select v-model="queryParams.type" placeholder="流水类型" clearable>
        <el-option label="收入" :value="1" />
        <el-option label="支出" :value="2" />
      </el-select>
      
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
      />
      
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>
    
    <!-- 数据表格 -->
    <el-table
      :data="tableData"
      v-loading="loading"
      border
      stripe
      style="width: 100%"
    >
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="realName" label="员工姓名" width="100" />
      <el-table-column prop="employeeId" label="工号" width="100" />
      <el-table-column prop="type" label="类型" width="80" align="center">
        <template #default="{ row }">
          <el-tag :type="row.type === 1 ? 'success' : 'danger'" size="small">
            {{ row.type === 1 ? '收入' : '支出' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="points" label="积分" width="100" align="center">
        <template #default="{ row }">
          <span :class="row.type === 1 ? 'income' : 'expense'">
            {{ row.type === 1 ? '+' : '-' }}{{ row.points }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="balanceBefore" label="变动前余额" width="120" align="right" />
      <el-table-column prop="balanceAfter" label="变动后余额" width="120" align="right" />
      <el-table-column prop="sourceType" label="来源类型" width="120">
        <template #default="{ row }">
          {{ getSourceLabel(row.sourceType) }}
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
      <el-table-column prop="createTime" label="时间" width="160" />
    </el-table>
    
    <!-- 分页 -->
    <div class="pagination">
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
    
    <!-- 积分发放对话框 -->
    <PointsGrantDialog
      v-model="grantDialogVisible"
      @success="handleGrantSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getPointsRecordList, getPointsStatistics } from '@/api/admin/points'
import { POINTS_SOURCE_MAP } from '@/utils/constants'
import PointsGrantDialog from './components/PointsGrantDialog.vue'

const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const grantDialogVisible = ref(false)
const dateRange = ref([])

const statistics = ref({
  totalGranted: 0,
  totalConsumed: 0,
  totalBalance: 0
})

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  sourceType: '',
  type: '',
  startTime: '',
  endTime: ''
})

const getSourceLabel = (sourceType) => {
  return POINTS_SOURCE_MAP[sourceType]?.label || sourceType
}



const loadData = async () => {
  loading.value = true
  try {
    const listRes = await getPointsRecordList(queryParams)
    console.log('积分列表返回:', listRes)
    
    if (listRes.code !== 1) {
      ElMessage.error(listRes.msg || '加载失败')
      return
    }
    
    // 获取数据 - 注意是 records 不是 list
    const records = listRes.data?.records || []
    const totalCount = listRes.data?.total || 0
    
    console.log('记录数:', records.length)
    console.log('第一条记录:', records[0])
    
    // 格式化数据
    tableData.value = records.map(item => ({
      ...item,
      // 格式化时间数组
      createTime: formatDateTime(item.createTime),
      // 确保字段存在
      employeeName: item.employeeName || item.realName || '-',
      employeeUsername: item.employeeUsername || item.username || '-'
    }))
    total.value = totalCount
    
    console.log('格式化后数据:', tableData.value)
    
    // 统计接口暂时跳过（如果404）
    try {
      const statsRes = await getPointsStatistics()
      if (statsRes.code === 1) {
        statistics.value = statsRes.data || {}
      }
    } catch (statsError) {
      console.log('统计接口暂不可用')
      statistics.value = { totalGranted: 0, totalConsumed: 0, totalBalance: 0 }
    }
    
  } catch (error) {
    console.error('加载积分数据失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 时间格式化函数 - 处理数组格式
const formatDateTime = (value) => {
  if (!value) return ''
  if (typeof value === 'string') {
    if (value.includes('T')) {
      return value.replace('T', ' ')
    }
    return value
  }
  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return String(value)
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
  queryParams.keyword = ''
  queryParams.sourceType = ''
  queryParams.type = ''
  dateRange.value = []
  queryParams.startTime = ''
  queryParams.endTime = ''
  handleSearch()
}

const handleSizeChange = (val) => {
  queryParams.pageSize = val
  loadData()
}

const handleCurrentChange = (val) => {
  queryParams.page = val
  loadData()
}

const handleGrant = () => {
  grantDialogVisible.value = true
}

const handleGrantSuccess = () => {
  grantDialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h2 {
      font-size: 20px;
      font-weight: 500;
      color: var(--text-primary);
    }
  }
  
  .stat-row {
    margin-bottom: 20px;
    
    .stat-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      
      .stat-label {
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 8px;
      }
      
      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: var(--primary-color);
      }
    }
  }
  
  .filter-bar {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    align-items: center;
    background: #fff;
    padding: 16px 20px;
    border-radius: 8px;
    
    .el-input, .el-select, .el-date-picker {
      width: 200px;
    }
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  .income {
    color: var(--success-color);
    font-weight: bold;
  }
  
  .expense {
    color: var(--danger-color);
    font-weight: bold;
  }
}
</style>