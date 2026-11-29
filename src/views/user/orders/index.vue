\<template>
  <div class="orders-page">
    <div class="page-header">
      <h2>我的订单</h2>
    </div>
    
    <!-- 订单状态标签 -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane label="全部订单" name="all" />
      <el-tab-pane label="待兑换" name="unpaid" />
      <el-tab-pane label="已兑换" name="paid" />
      <el-tab-pane label="已取消" name="cancelled" />
    </el-tabs>
    
    <!-- 订单列表 -->
    <div v-loading="loading">
      <div v-for="order in orderList" :key="order.id" class="order-card">
        <div class="order-header">
          <div class="order-info">
            <span class="order-no">订单号：{{ order.orderNo }}</span>
            <span class="order-time">{{ order.createTime }}</span>
          </div>
          <div class="order-status">
            <el-tag :type="getOrderStatusType(order.status)">
              {{ getOrderStatusLabel(order.status) }}
            </el-tag>
          </div>
        </div>
        
        <div class="order-body">
          <div class="product-info">
            <div class="product-image">
              <el-image
                :src="order.productImage || '/src/assets/default-product.png'"
                fit="cover"
              >
                <template #error>
                  <el-icon><Picture /></el-icon>
                </template>
              </el-image>
            </div>
            <div class="product-detail">
              <h4 class="product-name">{{ order.productName }}</h4>
              <p class="product-quantity">数量：{{ order.quantity }}</p>
            </div>
          </div>
          
          <div class="order-amount">
            <div class="points-cost">
              <span class="label">消耗积分：</span>
              <span class="value">{{ order.pointsCost }}</span>
            </div>
          </div>
        </div>
        
        <div class="order-footer">
          <div class="order-actions" v-if="order.status === 0">
            <el-button type="danger" size="small" @click="handleCancel(order)">
              取消订单
            </el-button>
          </div>
          <div class="order-actions" v-else-if="order.status === 1">
            <el-button type="success" size="small" @click="handleConfirm(order)">
              确认收货
            </el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <el-empty v-if="!loading && orderList.length === 0" description="暂无订单" />
    
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyOrders, cancelOrder, confirmOrder } from '@/api/user/order'

const loading = ref(false)
const total = ref(0)
const orderList = ref([])
const activeTab = ref('all')

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  status: null
})

const getOrderStatusType = (status) => {
  const map = {
    0: 'warning',
    1: 'success',
    2: 'info',
    3: 'success' 
  }
  return map[status] || 'info'
}

const getOrderStatusLabel = (status) => {
  const map = {
    0: '待兑换',
    1: '已兑换',
    2: '已取消',
    3: '已完成' 
  }
  return map[status] || '未知'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMyOrders(queryParams)
    orderList.value = res.data?.records || []
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('加载订单列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleTabChange = (tab) => {
  switch (tab) {
    case 'all':
      queryParams.status = null
      break
    case 'unpaid':
      queryParams.status = 0
      break
    case 'paid':
      queryParams.status = 1
      break
    case 'cancelled':
      queryParams.status = 2
      break
  }
  queryParams.page = 1
  loadData()
}

const handleCancel = (order) => {
  ElMessageBox.confirm(`确认取消订单【${order.orderNo}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await cancelOrder(order.id)
      ElMessage.success('订单已取消')
      loadData()
    } catch (error) {
      console.error('取消订单失败', error)
    }
  }).catch(() => {})
}

const handleConfirm = (order) => {
  ElMessageBox.confirm(`确认收货【${order.orderNo}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    try {
      await confirmOrder(order.id)
      ElMessage.success('确认收货成功')
      loadData()
    } catch (error) {
      console.error('确认收货失败', error)
    }
  }).catch(() => {})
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
.orders-page {
  padding: 20px;
  
  .page-header {
    margin-bottom: 20px;
    
    h2 {
      font-size: 20px;
      font-weight: 500;
      color: var(--text-primary);
    }
  }
  
  .order-card {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 16px;
    border: 1px solid var(--border-color);
    
    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-color);
      margin-bottom: 12px;
      
      .order-info {
        .order-no {
          font-size: 14px;
          color: var(--text-primary);
          margin-right: 12px;
        }
        
        .order-time {
          font-size: 12px;
          color: var(--text-secondary);
        }
      }
    }
    
    .order-body {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      
      .product-info {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .product-image {
          width: 60px;
          height: 60px;
          border-radius: 8px;
          overflow: hidden;
          background: var(--bg-color);
          
          .el-image {
            width: 100%;
            height: 100%;
          }
          
          .el-icon {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            color: var(--text-secondary);
          }
        }
        
        .product-detail {
          .product-name {
            font-size: 16px;
            color: var(--text-primary);
            margin-bottom: 4px;
            font-weight: 500;
          }
          
          .product-quantity {
            font-size: 13px;
            color: var(--text-secondary);
          }
        }
      }
      
      .order-amount {
        .points-cost {
          .label {
            font-size: 14px;
            color: var(--text-secondary);
          }
          
          .value {
            font-size: 18px;
            font-weight: bold;
            color: #E6A23C;
          }
        }
      }
    }
    
    .order-footer {
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>