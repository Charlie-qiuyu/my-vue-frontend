<template>
  <el-dialog
    title="手动发放积分"
    v-model="dialogVisible"
    width="500px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="选择员工" prop="employeeId">
        <!-- 如果从员工列表传入了员工，则显示员工信息且不可修改 -->
        <div v-if="employee">
          <el-input 
            :value="`${employee.realName} (${employee.username})`" 
            disabled
            placeholder="已选择员工"
          />
        </div>
        <!-- 否则显示搜索选择框 -->
        <el-select
          v-else
          v-model="formData.employeeId"
          filterable
          remote
          reserve-keyword
          placeholder="请输入员工姓名或工号"
          :remote-method="remoteSearch"
          :loading="searchLoading"
          style="width: 100%"
          :no-data-text="noDataText"
        >
          <el-option
            v-for="item in employeeOptions"
            :key="item.id"
            :label="`${item.realName} (${item.username})`"
            :value="item.id"
          />
        </el-select>
        <div v-if="searchKeyword && employeeOptions.length === 0 && !searchLoading" class="search-tip">
          <el-icon><InfoFilled /></el-icon>
          <span>未找到"{{ searchKeyword }}"相关的员工</span>
        </div>
      </el-form-item>
      
      <el-form-item label="积分数量" prop="points">
        <el-input-number
          v-model="formData.points"
          :min="1"
          :max="100000"
          style="width: 100%"
        />
      </el-form-item>
      
      <el-form-item label="来源类型" prop="sourceType">
        <el-select v-model="formData.sourceType" placeholder="请选择来源类型">
          <el-option label="任务奖励" value="TASK" />
          <el-option label="创新奖励" value="INNOVATION" />
          <el-option label="加班补贴" value="OVERTIME" />
          <el-option label="培训奖励" value="TRAINING" />
          <el-option label="手动调整" value="MANUAL" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="发放说明" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入发放说明"
        />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确认发放
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { InfoFilled } from '@element-plus/icons-vue'
import { grantPoints } from '@/api/admin/points'
import { searchEmployees } from '@/api/admin/employee'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  employee: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = ref(props.modelValue)
const submitting = ref(false)
const searchLoading = ref(false)
const formRef = ref(null)
const employeeOptions = ref([])
const searchKeyword = ref('')
const noDataText = ref('请输入关键字搜索员工')

const formData = reactive({
  employeeId: '',
  points: 100,
  sourceType: 'MANUAL',
  description: ''
})

const rules = {
  employeeId: [
    { required: true, message: '请选择员工', trigger: 'change' }
  ],
  points: [
    { required: true, message: '请输入积分数量', trigger: 'blur' }
  ],
  sourceType: [
    { required: true, message: '请选择来源类型', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入发放说明', trigger: 'blur' }
  ]
}

watch(() => props.modelValue, (val) => {
  dialogVisible.value = val
  if (val && props.employee) {
    // 如果传入了员工，直接设置员工ID
    formData.employeeId = props.employee.id
    employeeOptions.value = [props.employee]
  } else if (val) {
    resetForm()
  }
})

watch(() => dialogVisible.value, (val) => {
  emit('update:modelValue', val)
  if (!val) {
    resetForm()
  }
})

const resetForm = () => {
  formRef.value?.resetFields()
  formData.employeeId = ''
  formData.points = 100
  formData.sourceType = 'MANUAL'
  formData.description = ''
  employeeOptions.value = []
  searchKeyword.value = ''
}

const handleClose = () => {
  dialogVisible.value = false
}

const remoteSearch = async (query) => {
  if (!query || query.trim() === '') {
    employeeOptions.value = []
    searchKeyword.value = ''
    noDataText.value = '请输入关键字搜索员工'
    return
  }
  
  searchKeyword.value = query
  searchLoading.value = true
  noDataText.value = '搜索中...'
  
  try {
    const res = await searchEmployees({ keyword: query, pageSize: 10 })
    console.log('搜索结果:', res)
    
    if (res.code === 1) {
      employeeOptions.value = res.data?.records || []
      if (employeeOptions.value.length === 0) {
        noDataText.value = '未找到相关员工'
      } else {
        noDataText.value = '请输入关键字搜索员工'
      }
    } else {
      employeeOptions.value = []
      noDataText.value = res.msg || '搜索失败'
    }
  } catch (error) {
    console.error('搜索员工失败', error)
    employeeOptions.value = []
    noDataText.value = '搜索失败，请重试'
  } finally {
    searchLoading.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  if (!formData.employeeId) {
    ElMessage.warning('请先选择员工')
    return
  }
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await grantPoints(formData)
        ElMessage.success('积分发放成功')
        emit('success')
        dialogVisible.value = false
      } catch (error) {
        console.error('发放失败', error)
        ElMessage.error(error.response?.data?.msg || '发放失败')
      } finally {
        submitting.value = false
      }
    }
  })
}
</script>

<style scoped>
.search-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #E6A23C;
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>