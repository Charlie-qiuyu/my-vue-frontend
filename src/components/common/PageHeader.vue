<template>
  <div class="page-header">
    <div class="left">
      <h2>{{ title }}</h2>
      <slot name="description"></slot>
    </div>
    <div class="right">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  }
})
</script>

<style lang="scss" scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  
  .left {
    h2 {
      font-size: 20px;
      font-weight: 500;
      color: var(--text-primary);
    }
  }
  
  .right {
    display: flex;
    gap: 12px;
  }
}
</style>