<template>
  <div class="error-page">
    <div class="error-container">
      <div class="error-code">403</div>
      <div class="error-title">无权访问</div>
      <div class="error-desc">抱歉，您没有权限访问该页面</div>
      <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.error-page {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-color);
  
  .error-container {
    text-align: center;
    
    .error-code {
      font-size: 120px;
      font-weight: bold;
      color: var(--danger-color);
      line-height: 1;
      margin-bottom: 20px;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    .error-title {
      font-size: 24px;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    
    .error-desc {
      font-size: 16px;
      color: var(--text-secondary);
      margin-bottom: 30px;
    }
  }
}
</style>