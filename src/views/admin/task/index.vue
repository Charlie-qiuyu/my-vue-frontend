<template>
  <div class="page-container">
    <div class="page-header">
      <h2>任务管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>新增任务
      </el-button>
    </div>
    
    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-input
        v-model="queryParams.taskName"
        placeholder="任务名称"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select v-model="queryParams.taskType" placeholder="任务类型" clearable>
        <el-option label="日常任务" :value="1" />
        <el-option label="临时任务" :value="2" />
        <el-option label="创新任务" :value="3" />
      </el-select>
      
      <el-select v-model="queryParams.status" placeholder="状态" clearable>
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
      </el-select>
      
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
      <el-table-column prop="taskName" label="任务名称" min-width="180" />
      <el-table-column prop="taskDescription" label="任务描述" min-width="200" show-overflow-tooltip />
      <el-table-column prop="taskType" label="任务类型" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getTaskTypeType(row.taskType)" size="small">
            {{ getTaskTypeLabel(row.taskType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="pointsValue" label="奖励积分" width="100" align="center">
        <template #default="{ row }">
          <span style="color: #E6A23C; font-weight: bold">{{ row.pointsValue }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="applyDepartment" label="适用部门" width="120" />
      <el-table-column prop="status" label="状态" width="80" align="center">
        <template #default="{ row }">
          <el-switch
            v-model="row.status"
            :active-value="1"
            :inactive-value="0"
            @change="handleStatusChange(row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column label="操作" fixed="right" width="150">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>删除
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
    
    <!-- 任务表单对话框 -->
    <TaskDialog
      v-model="dialogVisible"
      :title="dialogTitle"
      :data="currentRow"
      @success="handleDialogSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTaskList, updateTaskStatus, deleteTask } from '@/api/admin/task'
import TaskDialog from './components/TaskDialog.vue'

const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增任务')
const currentRow = ref(null)

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  taskName: '',
  taskType: '',
  status: ''
})

const getTaskTypeType = (type) => {
  const map = {
    1: '',
    2: 'warning',
    3: 'success'
  }
  return map[type] || ''
}

const getTaskTypeLabel = (type) => {
  const map = {
    1: '日常任务',
    2: '临时任务',
    3: '创新任务'
  }
  return map[type] || '未知'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getTaskList(queryParams)
    tableData.value = res.data?.records || []
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('加载任务列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.page = 1
  loadData()
}

const handleReset = () => {
  queryParams.taskName = ''
  queryParams.taskType = ''
  queryParams.status = ''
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

const handleAdd = () => {
  currentRow.value = null
  dialogTitle.value = '新增任务'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  currentRow.value = { ...row }
  dialogTitle.value = '编辑任务'
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除任务【${row.taskName}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteTask(row.id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error('删除失败', error)
    }
  }).catch(() => {})
}

const handleStatusChange = async (row) => {
  try {
    await updateTaskStatus(row.id, row.status)
    ElMessage.success('状态更新成功')
  } catch (error) {
    row.status = row.status === 1 ? 0 : 1
    console.error('状态更新失败', error)
  }
}

const handleDialogSuccess = () => {
  dialogVisible.value = false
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
    
    .el-input, .el-select {
      width: 200px;
    }
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.table-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>