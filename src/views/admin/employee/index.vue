<template>
  <div class="page-container">
    <div class="page-header">
      <h2>员工管理</h2>
      <div>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增员工
        </el-button>
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon>导入
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>导出
        </el-button>
      </div>
    </div>
    
    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-input
        v-model="queryParams.keyword"
        placeholder="姓名/工号/手机号"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select v-model="queryParams.department" placeholder="选择部门" clearable>
        <el-option
          v-for="item in departments"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>
      
      <el-select v-model="queryParams.status" placeholder="状态" clearable>
        <el-option label="在职" :value="1" />
        <el-option label="离职" :value="0" />
      </el-select>
      
      <el-select v-model="queryParams.role" placeholder="角色" clearable>
        <el-option label="普通员工" value="EMPLOYEE" />
        <el-option label="部门经理" value="MANAGER" />
        <el-option label="HR管理员" value="HR" />
        <el-option label="系统管理员" value="ADMIN" />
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
      <el-table-column type="index" label="序号" width="150" align="center" />
      <el-table-column prop="username" label="工号" width="150" align="center" />
      <el-table-column prop="realName" label="姓名"width="150" align="center" />
      <el-table-column prop="phone" label="手机号" width="150" align="center" />
      <el-table-column prop="department" label="部门" width="150" align="center" />
      <el-table-column prop="position" label="职位"width="150" align="center" />
      <el-table-column prop="role" label="角色" width="150" align="center">
        <template #default="{ row }">
          <el-tag :type="getRoleType(row.role)" size="small">
            {{ getRoleLabel(row.role) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="pointsBalance" label="积分余额" width="150" align="center">
        <template #default="{ row }">
          <span style="color: #E6A23C; font-weight: bold">{{ row.pointsBalance || 0 }}</span>
        </template>
      </el-table-column>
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
      <el-table-column prop="createTime" label="创建时间" width="200" align="center" />
      <el-table-column label="操作" fixed="right" width="320">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="success" link @click="handleGrantPoints(row)">
              <el-icon><Coin /></el-icon>发放积分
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
    
    <!-- 员工表单对话框 -->
    <EmployeeDialog
      v-model="dialogVisible"
      :title="dialogTitle"
      :data="currentRow"
      @success="handleDialogSuccess"
    />
    
    <!-- 积分发放对话框 -->
    <PointsGrantDialog
      v-model="pointsDialogVisible"
      :employee="currentRow"
      @success="handlePointsSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getEmployeeList, updateEmployeeStatus, deleteEmployee } from '@/api/admin/employee'
import { DEPARTMENTS, ROLE_MAP } from '@/utils/constants'
import EmployeeDialog from './components/EmployeeDialog.vue'
import PointsGrantDialog from '../points/components/PointsGrantDialog.vue'

const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const dialogVisible = ref(false)
const pointsDialogVisible = ref(false)
const dialogTitle = ref('新增员工')
const currentRow = ref(null)

const departments = DEPARTMENTS

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  department: '',
  status: '',
  role: ''
})

const getRoleType = (role) => {
  return ROLE_MAP[role]?.type || ''
}

const getRoleLabel = (role) => {
  return ROLE_MAP[role]?.label || role
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getEmployeeList(queryParams)
    tableData.value = res.data?.records || []
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('加载员工列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.page = 1
  loadData()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.department = ''
  queryParams.status = ''
  queryParams.role = ''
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
  dialogTitle.value = '新增员工'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  currentRow.value = { ...row }
  dialogTitle.value = '编辑员工'
  dialogVisible.value = true
}

const handleGrantPoints = (row) => {
  currentRow.value = row
  pointsDialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除员工【${row.realName}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteEmployee(row.id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error('删除失败', error)
    }
  }).catch(() => {})
}

const handleStatusChange = async (row) => {
  try {
    await updateEmployeeStatus(row.id, row.status)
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

const handlePointsSuccess = () => {
  pointsDialogVisible.value = false
  loadData()
}

const handleImport = () => {
  ElMessage.info('开发中...')
}

const handleExport = () => {
  ElMessage.info('开发中...')
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>