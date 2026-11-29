<template>
  <div class="page-container">
    <div class="page-header">
      <h2>订单管理</h2>
      <el-button @click="handleExport">
        <el-icon><Download /></el-icon>导出
      </el-button>
    </div>
    
    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-input
        v-model="queryParams.keyword"
        placeholder="订单号/商品名称/收货人"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select v-model="queryParams.status" placeholder="订单状态" clearable>
        <el-option label="待兑换" :value="0" />
        <el-option label="已兑换" :value="1" />
        <el-option label="已取消" :value="2" />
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
      <el-table-column prop="orderNo" label="订单号" width="180" />
      <el-table-column prop="realName" label="员工姓名" width="100" />
      <el-table-column label="商品图片" width="80" align="center">
        <template #default="{ row }">
          <el-image
            v-if="row.productImage"
            :src="row.productImage"
            fit="cover"
            style="width: 50px; height: 50px; border-radius: 4px;"
            :preview-src-list="[row.productImage]"
          >
            <template #error>
              <div class="image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
            </template>
          </el-image>
          <div v-else class="image-placeholder">
            <el-icon><Picture /></el-icon>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="productName" label="商品名称" min-width="150" />
      <el-table-column prop="quantity" label="数量" width="80" align="center" />
      <el-table-column prop="pointsCost" label="消耗积分" width="100" align="center">
        <template #default="{ row }">
          <span style="color: #E6A23C; font-weight: bold">{{ row.pointsCost || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="receiverName" label="收货人" width="100">
        <template #default="{ row }">
          {{ row.receiverName || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="receiverPhone" label="联系电话" width="120">
        <template #default="{ row }">
          {{ row.receiverPhone || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column prop="exchangeTime" label="兑换时间" width="160">
        <template #default="{ row }">
          {{ row.exchangeTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="180">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="handleViewDetail(row)">
              <el-icon><View /></el-icon>详情
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="success"
              link
              @click="handleProcess(row)"
            >
              <el-icon><Check /></el-icon>发货
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="danger"
              link
              @click="handleCancel(row)"
            >
              <el-icon><Close /></el-icon>取消
            </el-button>
          </div>
        </template>
      </el-table-column>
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
    
    <!-- 订单详情对话框 -->
    <OrderDetail
      v-model="detailVisible"
      :order-id="currentOrderId"
      @success="handleDetailSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture, View, Check, Close, Search, Download } from '@element-plus/icons-vue'
import { getOrderList, updateOrderStatus, cancelOrder, exportOrder } from '@/api/admin/order'
import OrderDetail from './components/OrderDetail.vue'

const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const detailVisible = ref(false)
const currentOrderId = ref(null)
const dateRange = ref([])

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  status: '',
  startTime: '',
  endTime: ''
})

const getStatusType = (status) => {
  const map = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getStatusLabel = (status) => {
  const map = { 0: '待兑换', 1: '已兑换', 2: '已取消' }
  return map[status] || '未知'
}

const safeFormatDateTime = (value) => {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return ''
  if (value.length < 3) return ''
  try {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  } catch (e) {
    return ''
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getOrderList(queryParams)
    if (res && res.code === 1) {
      const records = res.data?.records || []
      total.value = res.data?.total || 0
      tableData.value = records.map(item => ({
        ...item,
        createTime: safeFormatDateTime(item.createTime),
        exchangeTime: safeFormatDateTime(item.exchangeTime),
        pointsCost: item.pointsCost || 0,
        quantity: item.quantity || 0,
        realName: item.realName || item.employeeName || '-'
      }))
    } else {
      ElMessage.error(res?.msg || '加载失败')
    }
  } catch (error) {
    console.error('加载订单列表失败:', error)
    ElMessage.error('加载订单列表失败')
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
  queryParams.keyword = ''
  queryParams.status = ''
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

const handleViewDetail = (row) => {
  console.log('查看详情，订单ID:', row.id)
  currentOrderId.value = row.id
  detailVisible.value = true
}

const handleProcess = (row) => {
  ElMessageBox.confirm(`确认将订单【${row.orderNo}】标记为已兑换？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    try {
      await updateOrderStatus(row.id, 1)
      ElMessage.success('处理成功')
      loadData()
    } catch (error) {
      console.error('处理失败:', error)
    }
  }).catch(() => {})
}

const handleCancel = (row) => {
  ElMessageBox.confirm(`确认取消订单【${row.orderNo}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await cancelOrder(row.id)
      ElMessage.success('取消成功')
      loadData()
    } catch (error) {
      console.error('取消失败:', error)
    }
  }).catch(() => {})
}

const handleExport = async () => {
  try {
    const res = await exportOrder(queryParams)
    const blob = new Blob([res], { type: 'application/vnd.ms-excel' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `订单列表_${new Date().getTime()}.xlsx`
    link.click()
    URL.revokeObjectURL(link.href)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

const handleDetailSuccess = () => {
  detailVisible.value = false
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
  
  .image-placeholder {
    width: 50px;
    height: 50px;
    background: #f5f7fa;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    color: #c0c4cc;
    font-size: 20px;
  }
}

.table-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>