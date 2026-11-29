<template>
  <div class="page-container">
    <div class="page-header">
      <h2>任务审核</h2>
    </div>

    <div class="filter-bar">
      <el-input
        v-model="keyword"
        placeholder="任务名称/员工姓名"
        clearable
        @keyup.enter="handleSearch"
        style="width: 250px"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" border stripe>
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="taskName" label="任务名称" min-width="150" />
      <el-table-column prop="employeeName" label="员工姓名" width="100" align="center" />
      <el-table-column prop="employeeUsername" label="工号" width="100" align="center" />
      <el-table-column prop="department" label="部门" width="120" align="center" />
      <el-table-column prop="pointsValue" label="奖励积分" width="100" align="center">
        <template #default="{ row }">
          <span style="color: #E6A23C; font-weight: bold">{{ row.pointsValue }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="submitDescription" label="提交描述" min-width="200" show-overflow-tooltip />
      
      <!-- ✅ 添加附件列 -->
      <el-table-column label="附件" width="150" align="center">
        <template #default="{ row }">
          <div v-if="row.attachments">
            <el-button 
              type="primary" 
              link 
              @click="viewAttachments(row)"
            >
              <el-icon><Paperclip /></el-icon>
              查看附件 ({{ getAttachmentCount(row) }})
            </el-button>
          </div>
          <span v-else>-</span>
        </template>
      </el-table-column>
      
      <el-table-column prop="submitTime" label="提交时间" width="160" align="center" />
      <el-table-column label="操作" fixed="right" width="180" align="center">
        <template #default="{ row }">
          <el-button type="success" link @click="handleApprove(row)">
            <el-icon><Check /></el-icon>通过
          </el-button>
          <el-button type="danger" link @click="handleReject(row)">
            <el-icon><Close /></el-icon>驳回
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadData"
        @current-change="loadData"
      />
    </div>

    <!-- 附件预览对话框 -->
    <el-dialog v-model="attachmentDialogVisible" title="任务附件" width="600px">
      <div class="attachment-list">
        <div 
          v-for="(url, index) in attachmentList" 
          :key="index" 
          class="attachment-item"
        >
          <el-image 
            v-if="isImage(url)"
            :src="url" 
            fit="contain"
            style="width: 100%; max-height: 300px;"
            :preview-src-list="attachmentList"
          />
          <div v-else class="file-attachment">
            <el-icon><Document /></el-icon>
            <a :href="url" target="_blank" rel="noopener noreferrer">
              附件 {{ index + 1 }}
            </a>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="attachmentDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 驳回对话框 -->
    <el-dialog v-model="rejectDialogVisible" title="驳回任务" width="450px">
      <el-form>
        <el-form-item label="任务名称">
          <span>{{ currentRow?.taskName }}</span>
        </el-form-item>
        <el-form-item label="员工姓名">
          <span>{{ currentRow?.employeeName }}</span>
        </el-form-item>
        <el-form-item label="驳回理由" required>
          <el-input
            v-model="rejectReason"
            type="textarea"
            :rows="3"
            placeholder="请输入驳回理由，员工将看到此信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Paperclip, Document } from '@element-plus/icons-vue'
import { getPendingTasks, approveTask, rejectTask } from '@/api/admin/taskReview'

const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const rejectDialogVisible = ref(false)
const rejectReason = ref('')
const currentRow = ref(null)
const attachmentDialogVisible = ref(false)
const attachmentList = ref([])

// 解析附件JSON字符串
const parseAttachments = (attachmentsJson) => {
  if (!attachmentsJson) return []
  try {
    return JSON.parse(attachmentsJson)
  } catch (e) {
    return [attachmentsJson]
  }
}

// 获取附件数量
const getAttachmentCount = (row) => {
  const list = parseAttachments(row.attachments)
  return list.length
}

// 判断是否为图片
const isImage = (url) => {
  if (!url) return false
  const imageExtensions = /\.(jpg|jpeg|png|gif|webp|bmp)$/i
  return imageExtensions.test(url) || url.includes('image')
}

// 查看附件
const viewAttachments = (row) => {
  attachmentList.value = parseAttachments(row.attachments)
  attachmentDialogVisible.value = true
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getPendingTasks({
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value
    })
    tableData.value = res.data?.records || []
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('加载待审核任务失败', error)
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
  loadData()
}

const handleReset = () => {
  keyword.value = ''
  handleSearch()
}

const handleApprove = (row) => {
  ElMessageBox.confirm(
    `确认通过【${row.taskName}】的审核？\n通过后将发放 ${row.pointsValue} 积分给 ${row.employeeName}。`,
    '审核通过',
    {
      confirmButtonText: '确认通过',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(async () => {
    try {
      await approveTask(row.id)
      ElMessage.success('审核通过，积分已发放')
      loadData()
    } catch (error) {
      console.error('审核失败', error)
      ElMessage.error(error.response?.data?.msg || '审核失败')
    }
  }).catch(() => {})
}

const handleReject = (row) => {
  currentRow.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请输入驳回理由')
    return
  }
  try {
    await rejectTask(currentRow.value.id, { reason: rejectReason.value })
    ElMessage.success('已驳回任务')
    rejectDialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('驳回失败', error)
    ElMessage.error(error.response?.data?.msg || '驳回失败')
  }
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
// ... 原有样式 ...

.attachment-list {
  .attachment-item {
    margin-bottom: 16px;
    border-bottom: 1px solid #eee;
    padding-bottom: 12px;
    
    &:last-child {
      border-bottom: none;
    }
    
    .file-attachment {
      display: flex;
      align-items: center;
      gap: 8px;
      
      a {
        color: #409EFF;
        text-decoration: none;
        
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }
}
</style>