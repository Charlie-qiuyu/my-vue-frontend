<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

onMounted(() => {
  // 只在有token且没有用户信息时才获取
  const token = localStorage.getItem('token')
  if (token && Object.keys(userStore.userInfo).length === 0) {
    userStore.getUserInfo().catch(() => {
      // 获取失败不自动退出，避免循环
      console.error('获取用户信息失败')
    })
  }
})
</script>

<style>
#app {
  height: 100%;
  width: 100%;
}
</style>