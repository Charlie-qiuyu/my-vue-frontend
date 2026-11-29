<template>
  <div class="navbar">
    <div class="left">
      <el-icon class="fold-icon" @click="toggleSidebar">
        <component :is="isCollapse ? 'Expand' : 'Fold'" />
      </el-icon>
      <breadcrumb />
    </div>
    
    <div class="right">
      <el-dropdown @command="handleCommand">
        <span class="user-info">
          <el-avatar :size="32" :src="userInfo.avatar">
            {{ userInfo.realName?.charAt(0) }}
          </el-avatar>
          <span class="name">{{ userInfo.realName }}</span>
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>个人中心
            </el-dropdown-item>
            <el-dropdown-item command="changePassword">
              <el-icon><Lock /></el-icon>修改密码
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'
import { ElMessageBox, ElMessage } from 'element-plus'
import Breadcrumb from './Breadcrumb.vue'

const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()

const userInfo = computed(() => userStore.userInfo)
const isCollapse = computed(() => !appStore.sidebar.opened)
const clientType = computed(() => userStore.clientType)

const toggleSidebar = () => {
  appStore.toggleSidebar()
}

const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      if (clientType.value === 'admin') {
        router.push('/admin/profile')
      } else {
        router.push('/profile')
      }
      break
    case 'changePassword':
      if (clientType.value === 'admin') {
        router.push('/admin/change-password')
      } else {
        router.push('/profile/change-password')
      }
      break
    case 'logout':
      handleLogout()
      break
  }
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确认退出登录吗？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 先清除本地存储，防止后续请求触发401
    localStorage.clear()
    
    await userStore.logout()
    
    ElMessage.success('已退出登录')
  } catch (error) {
    console.log('取消退出')
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  
  .left {
    display: flex;
    align-items: center;
    
    .fold-icon {
      font-size: 20px;
      cursor: pointer;
      margin-right: 16px;
      
      &:hover {
        color: var(--primary-color);
      }
    }
  }
  
  .right {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      
      .el-avatar {
        background-color: var(--primary-color);
      }
      
      .name {
        font-size: 14px;
        color: var(--text-primary);
      }
    }
    
    .points {
      display: flex;
      align-items: center;
      gap: 4px;
      background-color: var(--bg-color);
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 14px;
      color: var(--warning-color);
      
      .el-icon {
        font-size: 16px;
      }
    }
  }
}
</style>