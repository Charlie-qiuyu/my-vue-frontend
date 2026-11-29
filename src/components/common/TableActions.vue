<template>
  <div class="table-actions">
    <slot></slot>
  </div>
</template>

<script setup>
// 这是一个简单的容器组件，用于统一表格操作按钮样式
</script>

<style lang="scss" scoped>
.table-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  
  :deep(.el-button) {
    margin-left: 0;
    
    & + .el-button {
      margin-left: 0;
    }
  }
}
</style>