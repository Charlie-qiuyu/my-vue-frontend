<template>
  <div class="page-container">
    <div class="page-header">
      <h2>商品管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>新增商品
      </el-button>
    </div>
    
    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-input
        v-model="queryParams.productName"
        placeholder="商品名称"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select v-model="queryParams.category" placeholder="商品分类" clearable>
        <el-option label="实物商品" value="实物" />
        <el-option label="虚拟商品" value="虚拟" />
        <el-option label="带薪假期" value="假期" />
        <el-option label="其他" value="其他" />
      </el-select>
      
      <el-select v-model="queryParams.status" placeholder="状态" clearable>
        <el-option label="上架" :value="1" />
        <el-option label="下架" :value="0" />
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
      
      <!-- 商品图片列 - 修复预览bug -->
      <el-table-column label="商品图片" width="100" align="center">
        <template #default="{ row }">
          <div class="product-image-wrapper">
            <el-image
              v-if="row.productImage"
              :src="row.productImage"
              :preview-src-list="getPreviewList(row)"
              fit="cover"
              class="product-image"
              :initial-index="0"
              preview-teleported
              :z-index="3000"
              @click="handleImageClick(row)"
            >
              <template #error>
                <div class="image-error">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div v-else class="image-placeholder">
              <el-icon><Picture /></el-icon>
            </div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="productName" label="商品名称" min-width="150" />
      <el-table-column prop="productDescription" label="商品描述" min-width="200" show-overflow-tooltip />
      <el-table-column prop="pointsPrice" label="所需积分" width="100" align="center">
        <template #default="{ row }">
          <span style="color: #E6A23C; font-weight: bold">{{ row.pointsPrice }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="100" align="center">
        <template #default="{ row }">
          <span :class="{ 'low-stock': row.stock < 10 }">{{ row.stock }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="category" label="分类" width="100" align="center" />
      <el-table-column prop="status" label="状态" width="80" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
            {{ row.status === 1 ? '上架' : '下架' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column label="操作" fixed="right" width="200">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="success" link @click="handleToggleStatus(row)">
              <el-icon><Switch /></el-icon>{{ row.status === 1 ? '下架' : '上架' }}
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
    
    <!-- 商品表单对话框 -->
    <ProductDialog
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
import { Picture } from '@element-plus/icons-vue'
import { getProductList, updateProductStatus, deleteProduct } from '@/api/admin/product'
import ProductDialog from './components/ProductDialog.vue'

const loading = ref(false)
const total = ref(0)
const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增商品')
const currentRow = ref(null)

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  productName: '',
  category: '',
  status: ''
})

// 获取预览列表
const getPreviewList = (row) => {
  return row.productImage ? [row.productImage] : []
}

// 图片点击事件
const handleImageClick = (row) => {
  // 可以在这里添加其他逻辑，比如打开大图预览对话框
  console.log('点击图片:', row.productName)
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getProductList(queryParams)
    tableData.value = res.data?.records || []
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('加载商品列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.page = 1
  loadData()
}

const handleReset = () => {
  queryParams.productName = ''
  queryParams.category = ''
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
  dialogTitle.value = '新增商品'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  currentRow.value = { ...row }
  dialogTitle.value = '编辑商品'
  dialogVisible.value = true
}

const handleToggleStatus = (row) => {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '上架' : '下架'
  
  ElMessageBox.confirm(`确认${action}商品【${row.productName}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await updateProductStatus(row.id, newStatus)
      row.status = newStatus
      ElMessage.success(`${action}成功`)
    } catch (error) {
      console.error('操作失败', error)
    }
  }).catch(() => {})
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除商品【${row.productName}】吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteProduct(row.id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error('删除失败', error)
    }
  }).catch(() => {})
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
  
  .low-stock {
    color: var(--danger-color);
    font-weight: bold;
  }
  
  .product-image-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  
  .product-image {
    width: 60px;
    height: 60px;
    border-radius: 4px;
    cursor: pointer;
    object-fit: cover;
  }
  
  .image-error {
    width: 60px;
    height: 60px;
    background: #f5f7fa;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    color: #909399;
    font-size: 24px;
  }
  
  .image-placeholder {
    width: 60px;
    height: 60px;
    background: #f5f7fa;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    color: #c0c4cc;
    font-size: 24px;
  }
}

.table-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>