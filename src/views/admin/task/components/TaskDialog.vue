<template>
  <el-dialog
    :title="title"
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
      <el-form-item label="任务名称" prop="taskName">
        <el-input v-model="formData.taskName" placeholder="请输入任务名称" />
      </el-form-item>
      
      <el-form-item label="任务描述" prop="taskDescription">
        <el-input
          v-model="formData.taskDescription"
          type="textarea"
          :rows="3"
          placeholder="请输入任务描述"
        />
      </el-form-item>
      
      <el-form-item label="任务类型" prop="taskType">
        <el-select v-model="formData.taskType" placeholder="请选择任务类型">
          <el-option label="日常任务" :value="1" />
          <el-option label="临时任务" :value="2" />
          <el-option label="创新任务" :value="3" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="奖励积分" prop="pointsValue">
        <el-input-number
          v-model="formData.pointsValue"
          :min="0"
          :max="10000"
          style="width: 100%"
        />
      </el-form-item>
      
      <el-form-item label="适用部门" prop="applyDepartment">
        <el-select v-model="formData.applyDepartment" placeholder="请选择适用部门" clearable>
          <el-option label="全部部门" value="全部部门" />
          <el-option
            v-for="item in departments"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确认
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { addTask, updateTask } from '@/api/admin/task'
import { DEPARTMENTS } from '@/utils/constants'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '新增任务'
  },
  data: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = ref(props.modelValue)
const submitting = ref(false)
const formRef = ref(null)
const departments = DEPARTMENTS

const formData = reactive({
  taskName: '',
  taskDescription: '',
  taskType: 1,
  pointsValue: 100,
  applyDepartment: ''
})

const rules = {
  taskName: [
    { required: true, message: '请输入任务名称', trigger: 'blur' }
  ],
  taskType: [
    { required: true, message: '请选择任务类型', trigger: 'change' }
  ],
  pointsValue: [
    { required: true, message: '请输入奖励积分', trigger: 'blur' }
  ]
}

watch(() => props.modelValue, (val) => {
  dialogVisible.value = val
  if (val && props.data) {
    Object.assign(formData, props.data)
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
  formData.taskName = ''
  formData.taskDescription = ''
  formData.taskType = 1
  formData.pointsValue = 100
  formData.applyDepartment = ''
}

const handleClose = () => {
  dialogVisible.value = false
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (props.data) {
          await updateTask(formData)
          ElMessage.success('修改成功')
        } else {
          await addTask(formData)
          ElMessage.success('新增成功')
        }
        emit('success')
        dialogVisible.value = false
      } catch (error) {
        console.error('提交失败', error)
      } finally {
        submitting.value = false
      }
    }
  })
}
</script>