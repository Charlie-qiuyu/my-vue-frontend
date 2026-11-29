<template>
  <div class="profile-page">
    <el-row :gutter="20">
      <!-- 左侧信息卡片 -->
      <el-col :xs="24" :lg="8">
        <div class="profile-card">
          <div class="avatar-section">
            <el-avatar :size="100" :src="profileInfo.avatar">
              {{ profileInfo.realName?.charAt(0) }}
            </el-avatar>
            <h3>{{ profileInfo.realName }}</h3>
            <p>{{ profileInfo.position }} · {{ profileInfo.department }}</p>
          </div>
          
          <!-- 只有非管理员才显示积分统计 -->
          <div class="points-section" v-if="!isAdmin">
            <div class="points-item">
              <span class="label">当前积分</span>
              <span class="value">{{ profileInfo.pointsBalance || 0 }}</span>
            </div>
            <div class="points-item">
              <span class="label">累计获得</span>
              <span class="value">{{ statistics.totalEarned || 0 }}</span>
            </div>
            <div class="points-item">
              <span class="label">累计消费</span>
              <span class="value">{{ statistics.totalSpent || 0 }}</span>
            </div>
          </div>
          
          <div class="info-section">
            <div class="info-item">
              <el-icon><User /></el-icon>
              <span>工号：{{ profileInfo.username || '未设置' }}</span>
            </div>
            <div class="info-item">
              <el-icon><Phone /></el-icon>
              <span>手机：{{ profileInfo.phone || '未设置' }}</span>
            </div>
            <div class="info-item">
              <el-icon><Message /></el-icon>
              <span>邮箱：{{ profileInfo.email || '未设置' }}</span>
            </div>
            <div class="info-item">
              <el-icon><Calendar /></el-icon>
              <span>入职时间：{{ formatDate(profileInfo.entryDate) || '未知' }}</span>
            </div>
          </div>
        </div>
      </el-col>
      
      <!-- 右侧编辑表单 -->
      <el-col :xs="24" :lg="16">
        <div class="edit-card">
          <el-tabs v-model="activeTab">
            <el-tab-pane label="基本信息" name="info">
              <el-form
                ref="infoFormRef"
                :model="infoForm"
                :rules="infoRules"
                label-width="100px"
                class="profile-form"
              >
                <el-form-item label="真实姓名" prop="realName">
                  <el-input v-model="infoForm.realName" placeholder="请输入真实姓名" />
                </el-form-item>
                
                <el-form-item label="手机号码" prop="phone">
                  <el-input v-model="infoForm.phone" placeholder="请输入手机号码" />
                </el-form-item>
                
                <el-form-item label="电子邮箱" prop="email">
                  <el-input v-model="infoForm.email" placeholder="请输入电子邮箱" />
                </el-form-item>
                
                <el-form-item label="性别" prop="sex">
                  <el-radio-group v-model="infoForm.sex">
                    <el-radio label="男">男</el-radio>
                    <el-radio label="女">女</el-radio>
                  </el-radio-group>
                </el-form-item>
                
                <el-form-item>
                  <el-button type="primary" @click="handleUpdateInfo" :loading="infoLoading">
                    保存修改
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
            
            <el-tab-pane label="修改密码" name="password">
              <el-form
                ref="passwordFormRef"
                :model="passwordForm"
                :rules="passwordRules"
                label-width="100px"
                class="profile-form"
              >
                <el-form-item label="原密码" prop="oldPassword">
                  <el-input
                    v-model="passwordForm.oldPassword"
                    type="password"
                    placeholder="请输入原密码"
                    show-password
                  />
                </el-form-item>
                
                <el-form-item label="新密码" prop="newPassword">
                  <el-input
                    v-model="passwordForm.newPassword"
                    type="password"
                    placeholder="请输入新密码"
                    show-password
                  />
                </el-form-item>
                
                <el-form-item label="确认密码" prop="confirmPassword">
                  <el-input
                    v-model="passwordForm.confirmPassword"
                    type="password"
                    placeholder="请再次输入新密码"
                    show-password
                  />
                </el-form-item>
                
                <el-form-item>
                  <el-button type="primary" @click="handleChangePassword" :loading="passwordLoading">
                    修改密码
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
// 导入用户端的API
import { 
  getProfile as userGetProfile,
  updateProfile as userUpdateProfile, 
  changePassword as userChangePassword 
} from '@/api/user/auth'
// 导入管理端的API
import { 
  getProfile as adminGetProfile,
  updateProfile as adminUpdateProfile, 
  changePassword as adminChangePassword 
} from '@/api/admin/auth'
import { getUserPointsStats } from '@/api/user/points'
import { User, Phone, Message, Calendar } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const userStore = useUserStore()
const userInfo = userStore.userInfo
const isAdmin = computed(() => userStore.role === 'ADMIN')

// 定义 profileInfo 响应式变量
const profileInfo = ref({
  username: '',
  phone: '',
  email: '',
  entryDate: '',
  avatar: '',
  realName: '',
  position: '',
  department: '',
  pointsBalance: 0
})

const activeTab = ref('info')
const infoLoading = ref(false)
const passwordLoading = ref(false)
const infoFormRef = ref(null)
const passwordFormRef = ref(null)

const statistics = ref({
  totalEarned: 0,
  totalSpent: 0
})

const infoForm = reactive({
  realName: userInfo.realName || '',
  phone: userInfo.phone || '',
  email: userInfo.email || '',
  sex: userInfo.sex || '男'
})

const infoRules = {
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号码格式不正确', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ]
}

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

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
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const formatDate = (date) => {
  if (!date) return ''
  return dayjs(date).format('YYYY-MM-DD')
}

// 非管理员才加载积分统计
const loadStatistics = async () => {
  if (isAdmin.value) return
  
  try {
    const res = await getUserPointsStats()
    if (res.data) {
      statistics.value = {
        totalEarned: res.data.totalEarned || 0,
        totalSpent: res.data.totalSpent || 0
      }
    }
  } catch (error) {
    console.error('加载统计数据失败', error)
  }
}

// 加载个人信息
const loadProfileInfo = async () => {
  try {
    let res
    // 根据角色调用不同接口
    if (isAdmin.value) {
      res = await adminGetProfile()
    } else {
      res = await userGetProfile()
    }
    
    if (res.data) {
      profileInfo.value = { ...profileInfo.value, ...res.data }
      // 同步更新表单默认值
      infoForm.realName = res.data.realName || ''
      infoForm.phone = res.data.phone || ''
      infoForm.email = res.data.email || ''
      infoForm.sex = res.data.sex || '男'
    }
  } catch (error) {
    console.error('加载个人信息失败:', error)
    ElMessage.error('加载个人信息失败，请刷新页面重试')
  }
}

// 修改个人信息
const handleUpdateInfo = async () => {
  if (!infoFormRef.value) return
  
  await infoFormRef.value.validate(async (valid) => {
    if (valid) {
      infoLoading.value = true
      try {
        if (isAdmin.value) {
          await adminUpdateProfile(infoForm)
          console.log('使用管理端接口更新个人信息')
        } else {
          await userUpdateProfile(infoForm)
          console.log('使用用户端接口更新个人信息')
        }
        
        ElMessage.success('个人信息更新成功')
        await userStore.getUserInfo()
        await loadProfileInfo()
        
      } catch (error) {
        console.error('更新失败:', error)
        ElMessage.error(error.response?.data?.msg || '更新失败')
      } finally {
        infoLoading.value = false
      }
    }
  })
}

// 修改密码
const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      passwordLoading.value = true
      try {
        const passwordData = {
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        }
        
        if (isAdmin.value) {
          await adminChangePassword(passwordData)
          console.log('使用管理端接口修改密码')
        } else {
          await userChangePassword(passwordData)
          console.log('使用用户端接口修改密码')
        }
        
        ElMessage.success('密码修改成功，即将重新登录...')
        
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
        
        setTimeout(() => {
          userStore.logout()
        }, 2000)
        
      } catch (error) {
        console.error('修改密码失败:', error)
        ElMessage.error(error.response?.data?.msg || '修改密码失败')
      } finally {
        passwordLoading.value = false
      }
    }
  })
}

onMounted(() => {
  loadStatistics()
  loadProfileInfo()
})
</script>

<style lang="scss" scoped>
.profile-page {
  padding: 20px;
  
  .profile-card {
    background: #fff;
    border-radius: 12px;
    padding: 30px 20px;
    
    .avatar-section {
      text-align: center;
      margin-bottom: 30px;
      
      .el-avatar {
        margin-bottom: 16px;
        background-color: var(--primary-color);
        font-size: 40px;
      }
      
      h3 {
        font-size: 20px;
        color: var(--text-primary);
        margin-bottom: 4px;
        font-weight: 500;
      }
      
      p {
        font-size: 14px;
        color: var(--text-secondary);
      }
    }
    
    .points-section {
      display: flex;
      justify-content: space-around;
      padding: 20px 0;
      border-top: 1px solid var(--border-color);
      border-bottom: 1px solid var(--border-color);
      margin-bottom: 20px;
      
      .points-item {
        text-align: center;
        
        .label {
          font-size: 13px;
          color: var(--text-secondary);
          display: block;
          margin-bottom: 4px;
        }
        
        .value {
          font-size: 20px;
          font-weight: bold;
          color: #E6A23C;
        }
      }
    }
    
    .info-section {
      .info-item {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        font-size: 14px;
        color: var(--text-primary);
        
        .el-icon {
          color: var(--text-secondary);
          font-size: 16px;
        }
      }
    }
  }
  
  .edit-card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    
    .profile-form {
      max-width: 500px;
      margin-top: 20px;
    }
  }
}
</style>