<template>
  <div class="change-password">
    <div class="header">
      <el-button link @click="goBack">
        <el-icon><ArrowLeft /></el-icon>返回
      </el-button>
      <h3>修改密码</h3>
    </div>
    
    <el-card class="password-card">
      <el-form
        ref="formRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
        label-position="left"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入原密码"
            show-password
            clearable
          />
        </el-form-item>
        
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
            clearable
          />
          <div class="password-tip">密码长度为6-20位，包含字母和数字</div>
        </el-form-item>
        
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
            clearable
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            确认修改
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { changePassword } from '@/api/admin/auth'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const submitting = ref(false)

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 自定义确认密码验证
const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (value && !/(?=.*[A-Za-z])(?=.*\d)/.test(value)) {
          callback(new Error('密码必须包含字母和数字'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await changePassword({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        })
        
        ElMessage.success('密码修改成功，3秒后将重新登录')
        
        // 清空表单
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
        
        // 显示倒计时提示
        let countdown = 3
        const timer = setInterval(() => {
          ElMessage.info(`${countdown}秒后重新登录`)
          countdown--
        }, 1000)
        
        // 3秒后退出登录
        setTimeout(() => {
          clearInterval(timer)
          ElMessage.success('正在退出登录...')
          userStore.logout()
        }, 3000)
        
      } catch (error) {
        console.error('修改密码失败:', error)
        ElMessage.error(error.response?.data?.msg || '修改密码失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

const goBack = () => {
  router.back()
}
</script>

<style lang="scss" scoped>
.change-password {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
  
  .header {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    
    h3 {
      margin: 0 0 0 10px;
      font-size: 18px;
      font-weight: 500;
      color: var(--text-primary);
    }
  }
  
  .password-card {
    .password-tip {
      font-size: 12px;
      color: var(--text-secondary);
      margin-top: 4px;
    }
  }
}
</style>