<template>
  <el-dialog
    :title="title"
    v-model="dialogVisible"
    width="500px"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="商品名称" prop="productName">
        <el-input v-model="formData.productName" placeholder="请输入商品名称" />
      </el-form-item>

      <el-form-item label="商品描述" prop="productDescription">
        <el-input
          v-model="formData.productDescription"
          type="textarea"
          :rows="3"
          placeholder="请输入商品描述"
        />
      </el-form-item>

      <!-- ✅ 核心修改：使用 action + headers，直接上传 -->
      <el-form-item label="商品图片" prop="productImage">
        <el-upload
          class="avatar-uploader"
          :action="uploadUrl"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :before-upload="beforeUpload"
          accept="image/jpeg,image/jpg,image/png"
        >
          <img v-if="formData.productImage" :src="formData.productImage" class="product-image" />
          <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
        </el-upload>
        <div class="upload-tip">支持jpg、png格式，大小不超过5MB</div>
      </el-form-item>

      <el-form-item label="所需积分" prop="pointsPrice">
        <el-input-number v-model="formData.pointsPrice" :min="0" :max="100000" style="width: 100%" />
      </el-form-item>

      <el-form-item label="库存数量" prop="stock">
        <el-input-number v-model="formData.stock" :min="0" :max="99999" style="width: 100%" />
      </el-form-item>

      <el-form-item label="商品分类" prop="category">
        <el-select v-model="formData.category" placeholder="请选择分类">
          <el-option label="实物商品" value="实物" />
          <el-option label="虚拟商品" value="虚拟" />
          <el-option label="带薪假期" value="假期" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        确认
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { addProduct, updateProduct } from '@/api/admin/product'

const props = defineProps({
  modelValue: Boolean,
  title: String,
  data: Object
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = ref(props.modelValue)
const submitting = ref(false)
const formRef = ref(null)

const formData = reactive({
  id: '',
  productName: '',
  productDescription: '',
  productImage: '',
  pointsPrice: 100,
  stock: 0,
  category: '实物'
})

// 上传地址
const uploadUrl = '/api/common/upload/product'

// 上传请求头（带 token）
const uploadHeaders = {
  token: localStorage.getItem('token') || ''
}

// 校验规则
const rules = {
  productName: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  productImage: [{ required: true, message: '请上传商品图片', trigger: 'change' }],
  pointsPrice: [{ required: true, message: '请输入所需积分', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  category: [{ required: true, message: '请选择商品分类', trigger: 'change' }]
}

watch(() => props.modelValue, (val) => {
  dialogVisible.value = val
  if (val && props.data) {
    formData.id = props.data.id || ''
    formData.productName = props.data.productName || ''
    formData.productDescription = props.data.productDescription || ''
    formData.productImage = props.data.productImage || ''
    formData.pointsPrice = props.data.pointsPrice || 100
    formData.stock = props.data.stock || 0
    formData.category = props.data.category || '实物'
  }
})

watch(() => dialogVisible.value, (val) => {
  emit('update:modelValue', val)
  if (!val) resetForm()
})

const resetForm = () => {
  formRef.value?.resetFields()
  formData.id = ''
  formData.productName = ''
  formData.productDescription = ''
  formData.productImage = ''
  formData.pointsPrice = 100
  formData.stock = 0
  formData.category = '实物'
}

const handleClose = () => {
  dialogVisible.value = false
}

// 上传前校验
const beforeUpload = (file) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/jpg' || file.type === 'image/png'
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传 JPG/PNG 格式的图片！')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB！')
    return false
  }
  return true
}

// 上传成功回调
const handleUploadSuccess = (response) => {
  if (response.code === 1) {
    formData.productImage = response.data.url
    ElMessage.success('图片上传成功')
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

// 上传失败回调
const handleUploadError = (error) => {
  console.error('上传失败:', error)
  ElMessage.error('图片上传失败，请检查网络或联系管理员')
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  if (!formData.productImage) {
    ElMessage.warning('请先上传商品图片')
    return
  }

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (props.data) {
        await updateProduct(formData)
        ElMessage.success('修改成功')
      } else {
        await addProduct(formData)
        ElMessage.success('新增成功')
      }
      emit('success')
      dialogVisible.value = false
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error(error.response?.data?.msg || '操作失败')
    } finally {
      submitting.value = false
    }
  })
}
</script>

<style scoped>
.avatar-uploader :deep(.el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  width: 100%;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
}

.product-image {
  width: 100%;
  height: 150px;
  object-fit: contain;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}
</style>