<template>
  <div class="mall-page">
    <div class="page-header">
      <h2>福利商城</h2>
      <div class="user-points">
        <el-icon><Coin /></el-icon>
        <span>我的积分：{{ userPoints }}</span>
      </div>
    </div>
    
    <!-- 分类筛选 -->
    <div class="category-filter">
      <el-radio-group v-model="category" @change="handleCategoryChange">
        <el-radio-button label="">全部商品</el-radio-button>
        <el-radio-button label="实物">实物商品</el-radio-button>
        <el-radio-button label="虚拟">虚拟商品</el-radio-button>
        <el-radio-button label="假期">带薪假期</el-radio-button>
        <el-radio-button label="其他">其他</el-radio-button>
      </el-radio-group>
    </div>
    
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="queryParams.keyword"
        placeholder="搜索商品名称"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
        <template #append>
          <el-button @click="handleSearch">搜索</el-button>
        </template>
      </el-input>
    </div>
    
    <!-- 商品列表 -->
    <el-row :gutter="20">
      <el-col
        :xs="12"
        :sm="8"
        :md="6"
        :lg="4"
        v-for="product in productList"
        :key="product.id"
      >
        <div class="product-card" @click="handleViewDetail(product)">
          <div class="product-image">
            <el-image
              :src="product.productImage || '/src/assets/default-product.png'"
              fit="cover"
            >
              <template #error>
                <div class="image-error">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div class="product-tag" v-if="product.stock <= 0">已售罄</div>
          </div>
          
          <div class="product-info">
            <h3 class="product-name">{{ product.productName }}</h3>
            <p class="product-desc">{{ product.productDescription || '暂无描述' }}</p>
            <div class="product-price">
              <span class="points">{{ product.pointsPrice }}</span>
              <span class="unit">积分</span>
            </div>
            <div class="product-stock" :class="{ low: product.stock < 10 }">
              库存: {{ product.stock }}
            </div>
          </div>
          
          <div class="product-footer">
            <el-button
              type="primary"
              :disabled="product.stock <= 0 || product.pointsPrice > userPoints"
              size="small"
              @click.stop="handleExchange(product)"
            >
              {{ product.stock <= 0 ? '已售罄' : '立即兑换' }}
            </el-button>
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 空状态 -->
    <el-empty v-if="!loading && productList.length === 0" description="暂无商品" />
    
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
    
<!-- 商品详情对话框中添加收货信息表单 -->
<el-dialog v-model="detailVisible" :title="currentProduct?.productName" width="600px">
  <div v-if="currentProduct" class="product-detail">
    <el-row :gutter="20">
      <el-col :span="10">
        <div class="detail-image">
          <el-image :src="currentProduct.productImage" fit="cover" />
        </div>
      </el-col>
      <el-col :span="14">
        <div class="detail-info">
          <p class="detail-desc">{{ currentProduct.productDescription }}</p>
          
          <div class="detail-meta">
            <div class="meta-item">
              <span class="label">所需积分：</span>
              <span class="value points">{{ currentProduct.pointsPrice }}</span>
            </div>
            <div class="meta-item">
              <span class="label">商品库存：</span>
              <span class="value">{{ currentProduct.stock }}</span>
            </div>
          </div>
          
          <div class="exchange-quantity">
            <span class="label">兑换数量：</span>
            <el-input-number v-model="exchangeQuantity" :min="1" :max="currentProduct.stock" size="small" />
          </div>
          
          <!-- ✅ 添加收货信息（实物商品时显示） -->
          <div class="receiver-info" v-if="currentProduct.category === '实物'">
            <div class="info-title">收货信息</div>
            <el-form label-width="80px" size="small">
              <el-form-item label="收货人">
                <el-input v-model="receiverInfo.name" placeholder="请输入收货人姓名" />
              </el-form-item>
              <el-form-item label="联系电话">
                <el-input v-model="receiverInfo.phone" placeholder="请输入联系电话" />
              </el-form-item>
              <el-form-item label="收货地址">
                <el-input v-model="receiverInfo.address" type="textarea" :rows="2" placeholder="请输入收货地址" />
              </el-form-item>
              <el-form-item label="备注">
                <el-input v-model="receiverInfo.remark" placeholder="选填" />
              </el-form-item>
            </el-form>
          </div>
          
          <!-- 虚拟商品或假期不需要收货信息 -->
          <div class="virtual-tip" v-else>
            <el-alert title="虚拟商品无需填写收货信息" type="info" :closable="false" />
          </div>
          
          <div class="total-points">
            合计：<span class="points">{{ currentProduct.pointsPrice * exchangeQuantity }}</span> 积分
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
  
  <template #footer>
    <span class="dialog-footer">
      <el-button @click="detailVisible = false">取消</el-button>
      <el-button type="primary" :disabled="!canExchange" @click="handleExchangeConfirm">确认兑换</el-button>
    </span>
  </template>
</el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProductList, getProductDetail, exchangeProduct } from '@/api/user/mall'
import { getMyPoints } from '@/api/user/points'

const loading = ref(false)
const total = ref(0)
const productList = ref([])
const userPoints = ref(0)
const category = ref('')
const detailVisible = ref(false)
const currentProduct = ref(null)
const exchangeQuantity = ref(1)

// 添加收货信息
const receiverInfo = reactive({
  name: '',
  phone: '',
  address: '',
  remark: ''
})
const queryParams = reactive({
  page: 1,
  pageSize: 12,
  keyword: '',
  category: ''
})

const canExchange = computed(() => {
  if (!currentProduct.value) return false
  const totalPoints = currentProduct.value.pointsPrice * exchangeQuantity.value
  return currentProduct.value.stock >= exchangeQuantity.value && totalPoints <= userPoints.value
})

const loadData = async () => {
  loading.value = true
  try {
    const [productRes, pointsRes] = await Promise.all([
      getProductList(queryParams),
      getMyPoints()
    ])
    
    productList.value = productRes.data?.records || []
    total.value = productRes.data?.total || 0
    userPoints.value = pointsRes.data?.currentBalance || 0
  } catch (error) {
    console.error('加载商品列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleCategoryChange = () => {
  queryParams.category = category.value
  queryParams.page = 1
  loadData()
}

const handleSearch = () => {
  queryParams.page = 1
  loadData()
}

const handleViewDetail = async (product) => {
  try {
    const res = await getProductDetail(product.id)
    currentProduct.value = res.data
    exchangeQuantity.value = 1
    detailVisible.value = true
  } catch (error) {
    console.error('获取商品详情失败', error)
  }
}

const handleExchange = (product) => {
  if (product.pointsPrice > userPoints.value) {
    ElMessage.warning('积分不足，无法兑换')
    return
  }
  if (product.stock <= 0) {
    ElMessage.warning('商品已售罄')
    return
  }
  handleViewDetail(product)
}

// 修改确认兑换方法
const handleExchangeConfirm = async () => {
  if (!canExchange.value) return
  
  // 实物商品需要验证收货信息
  if (currentProduct.value?.category === '实物') {
    if (!receiverInfo.name) {
      ElMessage.warning('请填写收货人姓名')
      return
    }
    if (!receiverInfo.phone) {
      ElMessage.warning('请填写联系电话')
      return
    }
    if (!receiverInfo.address) {
      ElMessage.warning('请填写收货地址')
      return
    }
  }
  
  try {
    await exchangeProduct({
      productId: currentProduct.value.id,
      quantity: exchangeQuantity.value,
      receiverName: receiverInfo.name,
      receiverPhone: receiverInfo.phone,
      receiverAddress: receiverInfo.address,
      remark: receiverInfo.remark
    })
    
    ElMessage.success('兑换成功，请到订单页查看')
    detailVisible.value = false
    
    // 重置收货信息
    receiverInfo.name = ''
    receiverInfo.phone = ''
    receiverInfo.address = ''
    receiverInfo.remark = ''
    
    loadData()
  } catch (error) {
    console.error('兑换失败', error)
    ElMessage.error(error.response?.data?.msg || '兑换失败')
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
.mall-page {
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
    
    .user-points {
      display: flex;
      align-items: center;
      gap: 4px;
      background: #fff;
      padding: 8px 16px;
      border-radius: 20px;
      color: #E6A23C;
      font-weight: bold;
      
      .el-icon {
        font-size: 18px;
      }
    }
  }
  
  .category-filter {
    margin-bottom: 20px;
    background: #fff;
    padding: 16px;
    border-radius: 8px;
  }
  
  .search-bar {
    margin-bottom: 20px;
  }
  
  .product-card {
    background: #fff;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 20px;
    transition: all 0.3s;
    cursor: pointer;
    border: 1px solid var(--border-color);
    
    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      border-color: transparent;
    }
    
    .product-image {
      position: relative;
      height: 160px;
      overflow: hidden;
      
      .el-image {
        width: 100%;
        height: 100%;
      }
      
      .image-error {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--bg-color);
        color: var(--text-secondary);
        font-size: 32px;
      }
      
      .product-tag {
        position: absolute;
        top: 8px;
        right: 8px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 12px;
      }
    }
    
    .product-info {
      padding: 12px;
      
      .product-name {
        font-size: 14px;
        color: var(--text-primary);
        margin-bottom: 4px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .product-desc {
        font-size: 12px;
        color: var(--text-secondary);
        margin-bottom: 8px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .product-price {
        margin-bottom: 4px;
        
        .points {
          font-size: 18px;
          font-weight: bold;
          color: #E6A23C;
        }
        
        .unit {
          font-size: 12px;
          color: var(--text-secondary);
          margin-left: 2px;
        }
      }
      
      .product-stock {
        font-size: 12px;
        color: var(--text-secondary);
        
        &.low {
          color: var(--danger-color);
        }
      }
    }
    
    .product-footer {
      padding: 0 12px 12px;
    }
  }
  
  .product-detail {
    .detail-image {
      height: 200px;
      border-radius: 8px;
      overflow: hidden;
      
      .el-image {
        width: 100%;
        height: 100%;
      }
    }
    
    .detail-info {
      .detail-desc {
        font-size: 14px;
        color: var(--text-secondary);
        line-height: 1.6;
        margin-bottom: 16px;
      }
      
      .detail-meta {
        background: var(--bg-color);
        padding: 12px;
        border-radius: 8px;
        margin-bottom: 16px;
        
        .meta-item {
          display: flex;
          margin-bottom: 8px;
          
          &:last-child {
            margin-bottom: 0;
          }
          
          .label {
            width: 80px;
            font-size: 14px;
            color: var(--text-secondary);
          }
          
          .value {
            flex: 1;
            font-size: 14px;
            color: var(--text-primary);
            
            &.points {
              color: #E6A23C;
              font-weight: bold;
              font-size: 18px;
            }
            
            &.low {
              color: var(--danger-color);
            }
            
            &.insufficient {
              color: var(--danger-color);
            }
          }
        }
      }
      
      .exchange-quantity {
        display: flex;
        align-items: center;
        margin-bottom: 16px;
        
        .label {
          width: 80px;
          font-size: 14px;
          color: var(--text-secondary);
        }
      }
      
      .total-points {
        font-size: 16px;
        color: var(--text-primary);
        
        .points {
          font-size: 20px;
          font-weight: bold;
          color: #E6A23C;
        }
      }
    }
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.receiver-info {
  margin-top: 16px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  
  .info-title {
    font-size: 14px;
    font-weight: 500;
    color: #303133;
    margin-bottom: 12px;
    padding-left: 8px;
    border-left: 3px solid #409EFF;
  }
}

.virtual-tip {
  margin-top: 16px;
}
</style>