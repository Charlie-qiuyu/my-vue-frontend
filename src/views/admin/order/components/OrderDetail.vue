<template>
  <el-dialog
    title="订单详情"
    v-model="dialogVisible"
    width="650px"
    @close="handleClose"
  >
    <div v-loading="loading" class="order-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号" :span="2">
          {{ orderDetail.orderNo || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="员工姓名">
          {{ orderDetail.realName || orderDetail.employeeName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="员工工号">
          {{ orderDetail.username || orderDetail.employeeId || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="商品名称" :span="2">
          {{ orderDetail.productName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="商品图片">
          <el-image
            v-if="orderDetail.productImage"
            :src="orderDetail.productImage"
            fit="cover"
            style="width: 60px; height: 60px; border-radius: 4px;"
            :preview-src-list="[orderDetail.productImage]"
          />
          <span v-else>无图片</span>
        </el-descriptions-item>
        <el-descriptions-item label="消耗积分">
          <span style="color: #E6A23C;">{{ orderDetail.totalPoints || orderDetail.pointsCost || 0 }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="兑换数量">
          {{ orderDetail.quantity || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusType(orderDetail.status)">
            {{ getStatusLabel(orderDetail.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ formatDateTime(orderDetail.createTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="兑换时间">
          {{ formatDateTime(orderDetail.exchangeTime) || '未兑换' }}
        </el-descriptions-item>
        <el-descriptions-item label="收货人姓名">
          {{ orderDetail.receiverName || '未填写' }}
        </el-descriptions-item>
        <el-descriptions-item label="收货人电话">
          {{ orderDetail.receiverPhone || '未填写' }}
        </el-descriptions-item>
        <el-descriptions-item label="收货地址" :span="2">
          {{ orderDetail.receiverAddress || '未填写' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ orderDetail.remark || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </div>
    
    <template #footer>
      <el-button @click="dialogVisible = false">关闭</el-button>
      <el-button
        v-if="orderDetail.status === 0"
        type="success"
        @click="handleProcess"
      >
        标记为已兑换
      </el-button>
      <el-button
        v-if="orderDetail.status === 0"
        type="danger"
        @click="handleCancel"
      >
        取消订单
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getOrderDetail, updateOrderStatus, cancelOrder } from '@/api/admin/order'

const props = defineProps({
  modelValue: Boolean,
  orderId: [Number, String]
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = ref(props.modelValue)
const loading = ref(false)
const orderDetail = ref({})

const getStatusType = (status) => {
  const map = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getStatusLabel = (status) => {
  const map = { 0: '待兑换', 1: '已兑换', 2: '已取消' }
  return map[status] || '未知'
}

// 通用时间格式化函数
const formatDateTime = (value) => {
  if (!value) return ''
  
  // 如果是字符串（如 "2026-03-11T16:58:25"）
  if (typeof value === 'string') {
    if (value.includes('T')) {
      return value.replace('T', ' ')
    }
    return value
  }
  
  // 如果是数组格式
  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  
  // 如果是数字时间戳
  if (typeof value === 'number') {
    const date = new Date(value)
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hour = date.getHours()
    const minute = date.getMinutes()
    const second = date.getSeconds()
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  
  return String(value)
}

watch(() => props.modelValue, async (val) => {
  dialogVisible.value = val
  if (val && props.orderId) {
    loading.value = true
    try {
      const res = await getOrderDetail(props.orderId)
      if (res.code === 1) {
        orderDetail.value = res.data || {}
        console.log('订单详情数据:', orderDetail.value)
      }
    } catch (error) {
      console.error('加载订单详情失败:', error)
      ElMessage.error('加载订单详情失败')
    } finally {
      loading.value = false
    }
  }
})

watch(() => dialogVisible.value, (val) => {
  emit('update:modelValue', val)
})

const handleClose = () => {
  dialogVisible.value = false
}

const handleProcess = async () => {
  await ElMessageBox.confirm('确认将订单标记为已兑换吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info'
  })
  try {
    await updateOrderStatus(props.orderId, 1)
    ElMessage.success('处理成功')
    emit('success')
    dialogVisible.value = false
  } catch (error) {
    ElMessage.error('处理失败')
  }
}

const handleCancel = async () => {
  await ElMessageBox.confirm('确认取消该订单吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
  try {
    await cancelOrder(props.orderId)
    ElMessage.success('取消成功')
    emit('success')
    dialogVisible.value = false
  } catch (error) {
    ElMessage.error('取消失败')
  }
}
</script>