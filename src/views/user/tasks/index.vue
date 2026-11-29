<template>
  <div class="tasks-page">
    <div class="page-header">
      <h2>任务中心</h2>
    </div>
    
    <!-- 任务分类标签 -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane label="可领取" name="available" />
      <el-tab-pane label="进行中" name="processing" />
      <el-tab-pane label="待审核" name="pending" />
      <el-tab-pane label="已完成" name="completed" />
      <el-tab-pane label="已驳回" name="rejected" />
      <el-tab-pane label="已取消" name="cancelled" />
    </el-tabs>
    
    <!-- 任务列表 -->
    <el-row :gutter="20">
      <el-col
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
        v-for="task in taskList"
        :key="task.id"
      >
        <div class="task-card" @click="handleViewDetail(task)">
          <div class="task-header">
            <div class="task-type" :class="getTaskTypeClass(task.taskType)">
              {{ getTaskTypeLabel(task.taskType) }}
            </div>
            <div class="task-points">
              <el-icon><Coin /></el-icon>
              {{ task.pointsValue }}
            </div>
          </div>
          
          <div class="task-body">
            <h3 class="task-title">{{ task.taskName }}</h3>
            <p class="task-desc">{{ task.taskDescription || '暂无描述' }}</p>
          </div>
          
          <div class="task-footer">
            <div class="task-status">
              <el-tag :type="getTaskStatusType(task)" size="small">
                {{ getTaskStatusLabel(task) }}
              </el-tag>
            </div>
            <div class="task-action">
              <!-- 可领取任务：显示领取按钮 -->
              <el-button
                v-if="activeTab === 'available'"
                type="primary"
                size="small"
                @click.stop="handleAccept(task)"
              >
                立即领取
              </el-button>
              
              <!-- 进行中任务(status=1)：显示提交和取消按钮 -->
              <template v-else-if="task.status === 1">
                <el-button
                  type="success"
                  size="small"
                  @click.stop="handleSubmit(task)"
                >
                  提交任务
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  plain
                  @click.stop="handleCancel(task)"
                >
                  取消任务
                </el-button>
              </template>
              
              <!-- 待审核(status=2)：禁用状态 -->
              <el-button
                v-else-if="task.status === 2"
                type="warning"
                size="small"
                disabled
              >
                待审核
              </el-button>
              
              <!-- 已完成(status=3)：禁用状态 -->
              <el-button
                v-else-if="task.status === 3"
                type="success"
                size="small"
                disabled
              >
                已完成
              </el-button>
              
              <!-- 已驳回(status=-1)：显示驳回理由 -->
              <el-popover
                v-else-if="task.status === -1 && task.rejectReason"
                placement="top"
                :width="300"
                trigger="hover"
              >
                <template #reference>
                  <el-button
                    type="danger"
                    size="small"
                    plain
                    disabled
                  >
                    已驳回
                  </el-button>
                </template>
                <div class="reject-reason">
                  <el-icon><InfoFilled /></el-icon>
                  <span>驳回理由：{{ task.rejectReason }}</span>
                </div>
              </el-popover>
              
              <!-- 已取消(status=0)：无理由 -->
              <el-button
                v-else-if="task.status === 0"
                type="info"
                size="small"
                plain
                disabled
              >
                已取消
              </el-button>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 空状态 -->
    <el-empty v-if="!loading && taskList.length === 0" description="暂无任务" />
    
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[12, 24, 36, 48]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    
    <!-- 任务详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      :title="currentTask?.taskName"
      width="650px"
      class="task-detail-dialog"
    >
      <div v-if="currentTask" class="task-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="任务类型" :span="1">
            <el-tag :type="getTaskTypeTag(currentTask.taskType)" size="small">
              {{ getTaskTypeLabel(currentTask.taskType) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="奖励积分" :span="1">
            <span class="points-value">{{ currentTask.pointsValue }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="任务描述" :span="2">
            {{ currentTask.taskDescription || '暂无描述' }}
          </el-descriptions-item>
          <el-descriptions-item label="适用部门" v-if="currentTask.applyDepartment" :span="2">
            {{ currentTask.applyDepartment }}
          </el-descriptions-item>
          <el-descriptions-item label="提交描述" v-if="currentTask.submitDescription" :span="2">
            {{ currentTask.submitDescription }}
          </el-descriptions-item>
          <el-descriptions-item label="驳回理由" v-if="currentTask.rejectReason" :span="2">
            <span class="reject-text">{{ currentTask.rejectReason }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="领取时间" v-if="currentTask.acceptTime" :span="1">
            {{ formatDateTime(currentTask.acceptTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="提交时间" v-if="currentTask.submitTime" :span="1">
            {{ formatDateTime(currentTask.submitTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="完成时间" v-if="currentTask.completeTime" :span="2">
            {{ formatDateTime(currentTask.completeTime) }}
          </el-descriptions-item>
          
          <!-- 附件显示 -->
          <el-descriptions-item label="附件" v-if="getAttachmentList(currentTask.attachments).length > 0" :span="2">
            <div class="attachment-list">
              <div 
                v-for="(url, idx) in getAttachmentList(currentTask.attachments)" 
                :key="idx"
                class="attachment-item"
              >
                <el-image 
                  v-if="isImage(url)"
                  :src="url" 
                  fit="cover"
                  class="attachment-image"
                  :preview-src-list="getAttachmentList(currentTask.attachments)"
                  preview-teleported
                />
                <a v-else :href="url" target="_blank" rel="noopener noreferrer" class="attachment-link">
                  <el-icon><Link /></el-icon>
                  附件 {{ idx + 1 }}
                </a>
              </div>
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <el-button
            v-if="activeTab === 'available'"
            type="primary"
            @click="handleAcceptFromDetail"
          >
            立即领取
          </el-button>
          <el-button
            v-if="currentTask?.status === 1"
            type="success"
            @click="handleSubmitFromDetail"
          >
            提交任务
          </el-button>
          <el-button
            v-if="currentTask?.status === 1"
            type="danger"
            @click="handleCancelFromDetail"
          >
            取消任务
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 提交任务对话框 -->
    <el-dialog
      v-model="submitDialogVisible"
      title="提交任务"
      width="600px"
      class="submit-dialog"
    >
      <el-form
        ref="submitFormRef"
        :model="submitForm"
        :rules="submitRules"
        label-width="90px"
      >
        <el-form-item label="任务名称">
          <span class="task-name">{{ currentTask?.taskName }}</span>
        </el-form-item>
        
        <el-form-item label="完成描述" prop="description">
          <el-input
            v-model="submitForm.description"
            type="textarea"
            :rows="4"
            placeholder="请描述任务完成情况"
          />
        </el-form-item>
        
        <el-form-item label="附件">
          <el-upload
            v-model:file-list="submitForm.attachments"
            action="/api/common/upload/task"
            :headers="uploadHeaders"
            :limit="5"
            multiple
            list-type="picture-card"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :before-upload="beforeUpload"
          >
            <el-icon><Plus /></el-icon>
            <template #tip>
              <div class="upload-tip">
                <el-icon><InfoFilled /></el-icon>
                支持jpg、png、pdf、doc等格式，单个文件不超过10MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="submitDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitTask" :loading="submitting">
            提交
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Link, Plus, InfoFilled, Coin } from '@element-plus/icons-vue'
import { getAvailableTasks, getMyTasks, acceptTask, submitTask, cancelTask, getTaskDetail } from '@/api/user/task'
import { TASK_TYPE_MAP } from '@/utils/constants'

const loading = ref(false)
const submitting = ref(false)
const total = ref(0)
const taskList = ref([])
const activeTab = ref('available')
const detailVisible = ref(false)
const submitDialogVisible = ref(false)
const currentTask = ref(null)
const currentUserTaskId = ref(null)
const submitFormRef = ref(null)

const queryParams = reactive({
  page: 1,
  pageSize: 12,
  status: null
})

const submitForm = reactive({
  description: '',
  attachments: []
})

const submitRules = {
  description: [
    { required: true, message: '请输入任务完成描述', trigger: 'blur' }
  ]
}

// 上传请求头
const uploadHeaders = {
  token: localStorage.getItem('token') || ''
}

const getTaskTypeClass = (type) => {
  const map = { 1: 'daily', 2: 'temp', 3: 'innovation' }
  return map[type] || ''
}

const getTaskTypeTag = (type) => {
  const map = { 1: 'info', 2: 'warning', 3: 'success' }
  return map[type] || 'info'
}

const getTaskTypeLabel = (type) => {
  return TASK_TYPE_MAP[type]?.label || '未知'
}

// 根据任务状态获取标签类型
const getTaskStatusType = (task) => {
  if (activeTab.value === 'available') return 'primary'
  const map = { 
    1: 'primary', 
    2: 'warning', 
    3: 'success', 
    '-1': 'danger',   // 负数键名用引号
    0: 'info' 
  }
  return map[task.status] || 'info'
}

// 根据任务状态获取显示文案
const getTaskStatusLabel = (task) => {
  if (activeTab.value === 'available') return '可领取'
  const map = { 
    1: '进行中', 
    2: '待审核', 
    3: '已完成', 
    '-1': '已驳回',   // 负数键名用引号
    0: '已取消' 
  }
  return map[task.status] || '未知'
}

// 格式化时间
const formatDateTime = (value) => {
  if (!value) return ''
  if (typeof value === 'string') return value.replace('T', ' ')
  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return value
}

// 解析附件列表
const getAttachmentList = (attachments) => {
  if (!attachments) return []
  try {
    const parsed = JSON.parse(attachments)
    return Array.isArray(parsed) ? parsed : [parsed]
  } catch (e) {
    return [attachments]
  }
}

// 判断是否为图片
const isImage = (url) => {
  if (!url) return false
  const imageExtensions = /\.(jpg|jpeg|png|gif|webp|bmp)$/i
  return imageExtensions.test(url) || url.includes('image')
}

// 上传前校验
const beforeUpload = (file) => {
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}

// 上传成功回调
const handleUploadSuccess = (response, file, fileList) => {
  if (response.code === 1) {
    file.url = response.data.url
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

// 上传失败回调
const handleUploadError = (error) => {
  console.error('上传失败:', error)
  ElMessage.error('附件上传失败')
}

const loadData = async () => {
  loading.value = true
  try {
    let res
    if (activeTab.value === 'available') {
      res = await getAvailableTasks(queryParams)
      taskList.value = res.data?.records || []
    } else {
      let status = null
      switch (activeTab.value) {
        case 'processing':
          status = 1
          break
        case 'pending':
          status = 2
          break
        case 'completed':
          status = 3
          break
        case 'rejected':
          status = -1
          break
        case 'cancelled':
          status = 0
          break
      }
      const params = { ...queryParams, status }
      res = await getMyTasks(params)
      taskList.value = res.data?.records || []
    }
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('加载任务列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  queryParams.page = 1
  loadData()
}

// 修改后
const handleViewDetail = async (task) => {
  if (activeTab.value === 'available') {
    currentTask.value = task
    currentUserTaskId.value = null
  } else {
    // 我的任务：传 user_task 表的 id
    try {
      const res = await getTaskDetail(task.id)  // ✅ 改为 task.id
      currentTask.value = res.data
      currentUserTaskId.value = task.id
    } catch (error) {
      console.error('获取任务详情失败', error)
      currentTask.value = task
      currentUserTaskId.value = task.id
    }
  }
  detailVisible.value = true
}

const handleAccept = async (task) => {
  await ElMessageBox.confirm(`确认领取任务【${task.taskName}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info'
  })
  try {
    await acceptTask(task.id)
    ElMessage.success('领取成功')
    loadData()
  } catch (error) {
    console.error('领取失败', error)
    ElMessage.error(error.response?.data?.msg || '领取失败')
  }
}

const handleAcceptFromDetail = async () => {
  if (currentTask.value) {
    await handleAccept(currentTask.value)
    detailVisible.value = false
  }
}

const handleSubmit = (task) => {
  currentUserTaskId.value = task.id
  currentTask.value = task
  submitForm.description = ''
  submitForm.attachments = []
  submitDialogVisible.value = true
}

const handleSubmitFromDetail = () => {
  submitDialogVisible.value = true
}

const handleSubmitTask = async () => {
  if (!submitFormRef.value) return
  
  await submitFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const attachmentsList = submitForm.attachments
          .filter(item => item.url && !item.url.startsWith('blob:'))
          .map(item => item.url)
        
        if (attachmentsList.length === 0 && submitForm.attachments.length > 0) {
          ElMessage.warning('附件正在上传中，请稍后...')
          submitting.value = false
          return
        }
        
        await submitTask(currentUserTaskId.value, {
          description: submitForm.description,
          attachments: attachmentsList
        })
        
        ElMessage.success('提交成功，等待审核')
        submitDialogVisible.value = false
        detailVisible.value = false
        loadData()
      } catch (error) {
        console.error('提交失败', error)
        ElMessage.error(error.response?.data?.msg || '提交失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

const handleCancel = async (task) => {
  await ElMessageBox.confirm(`确认取消任务【${task.taskName}】吗？取消后无法恢复。`, '提示', {
    confirmButtonText: '确认取消',
    cancelButtonText: '再想想',
    type: 'warning'
  })
  try {
    await cancelTask(task.id)
    ElMessage.success('已取消任务')
    loadData()
  } catch (error) {
    console.error('取消失败', error)
    ElMessage.error(error.response?.data?.msg || '取消失败')
  }
}

const handleCancelFromDetail = async () => {
  if (currentUserTaskId.value) {
    await handleCancel({ id: currentUserTaskId.value, taskName: currentTask.value?.taskName })
    detailVisible.value = false
  }
}

const handleSizeChange = (val) => {
  queryParams.pageSize = val
  loadData()
}

const handleCurrentChange = (val) => {
  queryParams.page = val
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.tasks-page {
  padding: 20px;
  
  .page-header {
    margin-bottom: 20px;
    
    h2 {
      font-size: 20px;
      font-weight: 500;
      color: #303133;
      margin: 0;
    }
  }
  
  .task-card {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 20px;
    transition: all 0.3s;
    border: 1px solid #ebeef5;
    cursor: pointer;
    
    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      border-color: transparent;
    }
    
    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      
      .task-type {
        font-size: 12px;
        padding: 2px 10px;
        border-radius: 20px;
        
        &.daily {
          background: rgba(64, 158, 255, 0.1);
          color: #409EFF;
        }
        
        &.temp {
          background: rgba(230, 162, 60, 0.1);
          color: #E6A23C;
        }
        
        &.innovation {
          background: rgba(103, 194, 58, 0.1);
          color: #67C23A;
        }
      }
      
      .task-points {
        display: flex;
        align-items: center;
        gap: 4px;
        color: #E6A23C;
        font-weight: bold;
        font-size: 16px;
        
        .el-icon {
          font-size: 16px;
        }
      }
    }
    
    .task-body {
      margin-bottom: 16px;
      min-height: 70px;
      
      .task-title {
        font-size: 16px;
        color: #303133;
        margin-bottom: 8px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .task-desc {
        font-size: 13px;
        color: #909399;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }
    
    .task-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #ebeef5;
      padding-top: 12px;
    }
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

// 详情对话框样式
.task-detail-dialog {
  :deep(.el-descriptions) {
    .el-descriptions__label {
      width: 100px;
      background-color: #fafafa;
    }
  }
  
  .points-value {
    color: #E6A23C;
    font-weight: bold;
    font-size: 18px;
  }
  
  .reject-text {
    color: #F56C6C;
  }
  
  .attachment-list {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    
    .attachment-item {
      .attachment-image {
        width: 80px;
        height: 80px;
        border-radius: 8px;
        cursor: pointer;
        border: 1px solid #e4e7ed;
        
        &:hover {
          border-color: #409EFF;
        }
      }
      
      .attachment-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        background: #f5f7fa;
        border-radius: 6px;
        color: #409EFF;
        text-decoration: none;
        font-size: 13px;
        
        &:hover {
          background: #ecf5ff;
        }
      }
    }
  }
}

// 提交对话框样式
.submit-dialog {
  .task-name {
    font-weight: 500;
    color: #303133;
  }
  
  .upload-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 8px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

// 驳回理由弹窗样式
.reject-reason {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #F56C6C;
  font-size: 13px;
  line-height: 1.5;
  
  .el-icon {
    flex-shrink: 0;
    margin-top: 2px;
  }
}
</style>