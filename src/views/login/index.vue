<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-left">
        <div class="welcome">
          <h2>企业激励机制管理系统</h2>
          <p>积分激励 · 福利兑换 · 数据驱动</p>
        </div>
        <div class="features">
          <div class="feature-item" v-for="item in features" :key="item.title">
            <el-icon :size="24" :color="item.color">
              <component :is="item.icon" />
            </el-icon>
            <div class="feature-info">
              <h4>{{ item.title }}</h4>
              <p>{{ item.desc }}</p>
            </div>
          </div>
        </div>
        <div class="login-tip">
          <p>注意：管理端仅限系统管理员登录</p>
        </div>
      </div>
      
      <div class="login-right">
        <div class="login-form">
          <div class="logo">
            <el-icon size="40" color="#409EFF"><Present /></el-icon>
            <span>企业激励系统</span>
          </div>
          
          <el-tabs v-model="activeType" class="login-tabs">
            <el-tab-pane label="管理端登录" name="admin" />
            <el-tab-pane label="员工端登录" name="user" />
          </el-tabs>
          
          <el-form
            ref="formRef"
            :model="loginForm"
            :rules="loginRules"
            @keyup.enter="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                :prefix-icon="User"
                size="large"
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                :prefix-icon="Lock"
                show-password
                size="large"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                :loading="loading"
                @click="handleLogin"
                size="large"
                style="width: 100%"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
          

        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { User, Lock, Trophy, Present, DataLine } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const activeType = ref('admin')
const loading = ref(false)
const formRef = ref(null)

const loginForm = reactive({
  username: '',
  password: ''
})

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ]
}

const features = [
  {
    icon: 'Trophy',
    title: '积分激励',
    desc: '任务完成、创新贡献、加班补贴，多种积分获取方式',
    color: '#E6A23C'
  },
  {
    icon: 'Present',
    title: '福利兑换',
    desc: '实物礼品、虚拟商品、带薪假期，丰富兑换选择',
    color: '#67C23A'
  },
  {
    icon: 'DataLine',
    title: '数据驱动',
    desc: '实时统计、多维分析、数据看板，辅助决策',
    color: '#409EFF'
  }
]

const handleLogin = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await userStore.login(loginForm, activeType.value)
        ElMessage.success('登录成功')
        router.push('/')
      } catch (error) {
        console.error('登录失败', error)
        if (error.message === '只有系统管理员可以登录管理端') {
          ElMessage.error('只有系统管理员可以登录管理端')
        } else {
          ElMessage.error('用户名或密码错误')
        }
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.login-container {
  height: 100%;
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  
  .login-box {
    width: 1000px;
    height: 600px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
    display: flex;
    overflow: hidden;
    
    .login-left {
      flex: 1;
      background: linear-gradient(145deg, #667eea 0%, #764ba2 100%);
      padding: 40px;
      color: #fff;
      display: flex;
      flex-direction: column;
      position: relative;
      
      .welcome {
        margin-bottom: 40px;
        
        h2 {
          font-size: 28px;
          margin-bottom: 12px;
          font-weight: 500;
        }
        
        p {
          font-size: 16px;
          opacity: 0.9;
        }
      }
      
      .features {
        flex: 1;
        
        .feature-item {
          display: flex;
          align-items: center;
          margin-bottom: 30px;
          
          .el-icon {
            margin-right: 16px;
            background: rgba(255, 255, 255, 0.2);
            padding: 12px;
            border-radius: 12px;
          }
          
          .feature-info {
            h4 {
              font-size: 16px;
              margin-bottom: 4px;
              font-weight: 500;
            }
            
            p {
              font-size: 14px;
              opacity: 0.8;
            }
          }
        }
      }
      
      .login-tip {
        position: absolute;
        bottom: 30px;
        left: 40px;
        right: 40px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 8px;
        font-size: 14px;
        text-align: center;
        backdrop-filter: blur(5px);
        
        p {
          margin: 0;
          color: #ffd04b;
          font-weight: bold;
        }
      }
    }
    
    .login-right {
      width: 400px;
      padding: 40px;
      
      .login-form {
        height: 100%;
        display: flex;
        flex-direction: column;
        
        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 40px;
          
          .el-icon {
            font-size: 40px;
          }
          
          span {
            font-size: 20px;
            font-weight: 500;
            color: var(--text-primary);
          }
        }
        
        .login-tabs {
          margin-bottom: 30px;
        }
        
        .demo-account {
          margin-top: auto;
          padding: 16px;
          background: var(--bg-color);
          border-radius: 8px;
          font-size: 13px;
          color: var(--text-secondary);
          
          p {
            margin: 4px 0;
            
            &:first-child {
              font-weight: bold;
              color: var(--text-primary);
            }
          }
        }
      }
    }
  }
}
</style>