<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item
      v-for="(item, index) in breadcrumbs"
      :key="item.path"
    >
      <router-link v-if="index !== breadcrumbs.length - 1" :to="item.path">
        {{ item.meta.title }}
      </router-link>
      <span v-else>{{ item.meta.title }}</span>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  return matched
})
</script>

<style lang="scss" scoped>
.el-breadcrumb {
  font-size: 14px;
  line-height: var(--header-height);
  
  :deep(.el-breadcrumb__inner) {
    a, &.is-link {
      font-weight: normal;
      color: var(--text-secondary);
      
      &:hover {
        color: var(--primary-color);
      }
    }
    
    &.is-link {
      font-weight: 500;
      color: var(--text-primary);
    }
  }
}
</style>