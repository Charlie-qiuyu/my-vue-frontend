<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '240px'" class="aside">
      <div class="logo" :class="{ collapse: isCollapse }">
        <img src="/vite.svg" alt="logo" />
        <span v-show="!isCollapse">企业激励系统</span>
      </div>
      <Sidebar :is-collapse="isCollapse" />
    </el-aside>
    
    <el-container>
      <!-- 头部 -->
      <el-header class="header">
        <Navbar />
      </el-header>
      
      <!-- 主要内容区 -->
      <el-main class="main">
        <AppMain />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'
import AppMain from './components/AppMain.vue'

const appStore = useAppStore()
const isCollapse = computed(() => !appStore.sidebar.opened)
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100%;
  width: 100%;
  
  .aside {
    background-color: var(--sidebar-bg);
    transition: width 0.3s;
    overflow: hidden;
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
    
    .logo {
      height: 60px;
      display: flex;
      align-items: center;
      padding: 0 16px;
      background-color: #2b3a4a;
      color: #fff;
      font-size: 18px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      
      img {
        width: 32px;
        height: 32px;
        margin-right: 12px;
        flex-shrink: 0;
      }
      
      &.collapse {
        padding: 0;
        justify-content: center;
        
        img {
          margin-right: 0;
        }
      }
    }
  }
  
  .header {
    background-color: var(--header-bg);
    padding: 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    height: var(--header-height);
    line-height: var(--header-height);
  }
  
  .main {
    background-color: var(--bg-color);
    padding: 0;
    height: calc(100vh - var(--header-height));
    overflow-y: auto;
  }
}
</style>