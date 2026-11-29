<template>
  <div class="user-rank-card" v-loading="loading">
    <div v-if="rankData && rankData.department" class="rank-content">
      <div class="rank-header">
        <h3>我在部门中的排名</h3>
      </div>
      
      <div class="rank-info">
        <div class="rank-number">
          <span class="rank-value">{{ rankData.myRank }}</span>
          <span class="rank-total">/ {{ rankData.employeeCount }}</span>
        </div>
        <div class="rank-detail">
          <p>部门：<strong>{{ rankData.department }}</strong></p>
          <p>我的积分：<span class="my-points">{{ rankData.myPoints }}</span></p>
          <p>部门总积分：{{ rankData.totalPoints }}</p>
          <p>人均积分：{{ rankData.averagePoints }}</p>
        </div>
      </div>
      
      <!-- 进度条 -->
      <div class="rank-progress">
        <div class="progress-label">
          <span>排名靠前</span>
          <span>排名靠后</span>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: progressPercent + '%' }"
          ></div>
        </div>
        <div class="progress-percent">
          超过 {{ progressPercent }}% 的同事
        </div>
      </div>
      
      <!-- 部门内排名列表 -->
      <div class="rank-list">
        <div class="list-header">
          <span>排名</span>
          <span>姓名</span>
          <span>积分</span>
        </div>
        <div class="list-body">
          <div 
            v-for="item in rankData.rankList" 
            :key="item.rank"
            class="list-item"
            :class="{ 'is-me': item.isMe }"
          >
            <span class="rank">{{ item.rank }}</span>
            <span class="name">{{ item.realName }}</span>
            <span class="points">{{ item.pointsBalance }}</span>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="empty-rank">
      <el-empty description="暂无部门排名数据" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getUserDepartmentRank } from '@/api/user/statistics'

const loading = ref(false)
const rankData = ref(null)

const progressPercent = computed(() => {
  if (!rankData.value || rankData.value.employeeCount === 0) return 0
  return Math.round((1 - rankData.value.myRank / rankData.value.employeeCount) * 100)
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getUserDepartmentRank()
    if (res.data) {
      rankData.value = res.data
    }
  } catch (error) {
    console.error('加载部门排名失败', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.user-rank-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  min-height: 300px;
  
  .rank-header {
    margin-bottom: 20px;
    border-bottom: 1px solid #eee;
    padding-bottom: 12px;
    
    h3 {
      font-size: 16px;
      font-weight: 500;
      color: #303133;
      margin: 0;
    }
  }
  
  .rank-info {
    display: flex;
    align-items: center;
    gap: 24px;
    margin-bottom: 24px;
    
    .rank-number {
      text-align: center;
      min-width: 100px;
      
      .rank-value {
        font-size: 48px;
        font-weight: bold;
        color: #409EFF;
      }
      
      .rank-total {
        font-size: 18px;
        color: #909399;
      }
    }
    
    .rank-detail {
      flex: 1;
      
      p {
        margin: 6px 0;
        font-size: 14px;
        color: #606266;
        
        .my-points {
          color: #E6A23C;
          font-weight: bold;
          font-size: 18px;
        }
      }
    }
  }
  
  .rank-progress {
    margin-bottom: 24px;
    padding: 16px;
    background: #f5f7fa;
    border-radius: 8px;
    
    .progress-label {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #909399;
      margin-bottom: 8px;
    }
    
    .progress-bar {
      height: 8px;
      background: #e4e7ed;
      border-radius: 4px;
      overflow: hidden;
      
      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #67C23A, #409EFF);
        border-radius: 4px;
        transition: width 0.3s;
      }
    }
    
    .progress-percent {
      text-align: center;
      font-size: 12px;
      color: #409EFF;
      margin-top: 8px;
    }
  }
  
  .rank-list {
    .list-header {
      display: flex;
      padding: 10px 0;
      border-bottom: 1px solid #ebeef5;
      font-size: 14px;
      font-weight: 500;
      color: #909399;
      
      span {
        flex: 1;
        text-align: center;
      }
    }
    
    .list-body {
      max-height: 300px;
      overflow-y: auto;
      
      .list-item {
        display: flex;
        padding: 10px 0;
        border-bottom: 1px solid #f0f0f0;
        font-size: 14px;
        
        span {
          flex: 1;
          text-align: center;
        }
        
        .rank {
          color: #909399;
        }
        
        .points {
          color: #E6A23C;
          font-weight: 500;
        }
        
        &.is-me {
          background: #ecf5ff;
          margin: 0 -10px;
          padding: 10px;
          border-radius: 4px;
          
          .rank, .name, .points {
            font-weight: bold;
            color: #409EFF;
          }
        }
      }
    }
  }
}

.empty-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}
</style>