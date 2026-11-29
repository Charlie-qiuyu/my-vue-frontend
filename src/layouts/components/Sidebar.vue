<template>
  <el-menu
    :default-active="activeMenu"
    :collapse="isCollapse"
    :background-color="variables.sidebarBg"
    :text-color="variables.sidebarText"
    :active-text-color="variables.primaryColor"
    :collapse-transition="false"
    unique-opened
    router
  >
    <sidebar-item
      v-for="route in filteredRoutes"
      :key="route.path"
      :item="route"
      :base-path="route.path"
      :is-collapse="isCollapse"
    />
  </el-menu>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { constantRoutes, adminRoutes, userRoutes } from '../constants/menu'
import SidebarItem from './SidebarItem.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const props = defineProps({
  isCollapse: {
    type: Boolean,
    default: false
  }
})

const variables = {
  sidebarBg: '#304156',
  sidebarText: '#bfcbd9',
  primaryColor: '#409EFF'
}

const activeMenu = computed(() => {
  const { meta, path } = route
  if (meta.activeMenu) {
    return meta.activeMenu
  }
  return path
})

// 根据用户角色过滤路由
const filteredRoutes = computed(() => {
  const role = userStore.role
  
  let routes = [...constantRoutes]
  
  // 根据角色添加对应路由
  if (role === 'ADMIN') {
    // 管理员可以看到所有路由
    routes = [...routes, ...adminRoutes]
  } else {
    // 其他角色（HR、MANAGER、EMPLOYEE）只能看到用户端路由
    routes = [...routes, ...userRoutes]
  }
  
  return routes
})
</script>