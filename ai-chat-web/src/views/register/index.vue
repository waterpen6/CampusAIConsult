<script setup>
import { computed, ref } from 'vue'
import { userRegisterService } from '@/api/user'
import { Lock, User, Message } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores'
import emitter from '@/utils/EventEmitter'
import { useI18n } from 'vue-i18n'

const userStore = useUserStore()
const { t } = useI18n()
const formModel = ref({
  username: '',
  password: '',
  confirmPassword: '',
  email: '',
})

const formRef = ref(null)
const mobileTitle = computed(() => t('auth.register').toUpperCase())

const validatePassword = (rule, value, callback) => {
  if (value !== formModel.value.password) {
    callback(new Error(t('user.passwordNotMatch') || ''))
  } else {
    callback()
  }
}

const rules = {
  username: [
    { required: true, message: t('auth.usernameRequired'), trigger: 'blur' },
    { min: 3, max: 16, message: t('validation.minLength', { field: t('auth.username'), min: 3 }), trigger: 'blur' },
  ],
  password: [
    { required: true, message: t('auth.passwordRequired'), trigger: 'blur' },
    { min: 6, max: 20, message: t('validation.minLength', { field: t('auth.password'), min: 6 }), trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: t('auth.passwordRequired'), trigger: 'blur' },
    { validator: validatePassword, trigger: 'blur' },
  ],
  email: [
    { required: true, message: t('auth.emailRequired'), trigger: 'blur' },
    { type: 'email', message: t('auth.emailInvalid'), trigger: 'blur' },
  ],
}

const onSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (loading.value) return
      loading.value = true
      try {
        const res = await userRegisterService(formModel.value)
        if (res.code === 1) {
          ElMessage.success(t('auth.registerSuccess'))
          userStore.setToken(res.data)
          emitter.emit('ROUTE_CHANGE', { path: '/' })
        } else {
          ElMessage.error(res.msg)
        }
      } finally {
        loading.value = false
      }
    }
  })
}

const showLogin = () => {
  emitter.emit('ROUTE_CHANGE', { path: '/login' })
}

const loading = ref(false)
</script>

<template>
  <div class="login-container">
    <div class="login-background">
      <div class="background-overlay"></div>
    </div>

    <div class="mobile-auth-header">
      <button type="button" class="nav-icon" aria-label="Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>
      <div class="mobile-title">
        <p class="title-text">{{ mobileTitle }}</p>
        <p class="subtitle">{{ t('auth.registerNow') }}</p>
      </div>
      <button type="button" class="nav-icon profile" aria-label="Profile">
        <el-icon><User /></el-icon>
      </button>
    </div>

    <div class="login-card">
      <div class="card-header">
        <h1>{{ t('auth.register') }}</h1>
        <p>{{ t('auth.registerNow') }}</p>
      </div>

      <el-form ref="formRef" :model="formModel" :rules="rules" class="login-form">
        <!-- 输入框部分 -->
        <div class="form-group">
          <el-form-item prop="username">
            <el-input
              v-model="formModel.username"
              :prefix-icon="User"
              :placeholder="t('auth.usernamePlaceholder')"
              class="custom-input"
            />
          </el-form-item>
        </div>
        <div class="form-group">
          <el-form-item prop="email">
            <el-input
              v-model="formModel.email"
              :prefix-icon="Message"
              :placeholder="t('auth.emailPlaceholder')"
              class="custom-input"
            />
          </el-form-item>
        </div>

        <div class="form-group">
          <el-form-item prop="password">
            <el-input
              v-model="formModel.password"
              :prefix-icon="Lock"
              :placeholder="t('auth.passwordPlaceholder')"
              type="password"
              show-password
              class="custom-input"
            />
          </el-form-item>
        </div>

        <div class="form-group">
          <el-form-item prop="confirmPassword">
            <el-input
              v-model="formModel.confirmPassword"
              :prefix-icon="Lock"
              :placeholder="t('auth.confirmPassword')"
              type="password"
              show-password
              class="custom-input"
            />
          </el-form-item>
        </div>

        <el-button class="login-button" type="primary" :loading="loading" @click="onSubmit">
          {{ t('auth.register') }}
        </el-button>

        <div class="register-tip">
          {{ t('auth.hasAccount') }}
          <el-link type="primary" @click="showLogin">{{ t('auth.loginNow') }}</el-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
  position: relative;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  flex-direction: column;
  padding: 20px 0;

  .login-background {
    position: absolute;
    width: 100%;
    height: 100%;
    background: url('@/assets/images/jks.jpg') no-repeat center/cover;
    filter: blur(1px);
    transform: scale(1.02);

    .background-overlay {
      position: absolute;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.4);
    }
  }

  .login-card {
    position: relative;
    width: 90%;
    max-width: 450px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 16px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
    padding: 40px;
    transform: translateY(-5%);
    transition: all 0.3s ease;

    .card-header {
      text-align: center;
      margin-bottom: 32px;

      h1 {
        font-size: 24px;
        color: #303133;
        margin-bottom: 8px;
      }

      p {
        color: #909399;
        font-size: 14px;
      }
    }

    .login-form {
      .form-group {
        margin-bottom: 18px;

        .custom-input {
          :deep(.el-input__inner) {
            height: 44px;
            border-radius: 8px;
            padding-left: 40px;
            background: #f5f7fa;
            transition: all 0.3s;

            &:focus {
              background: #fff;
              border-color: #409eff;
              box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
            }
          }

          :deep(.el-input__prefix) {
            left: 12px;
            display: flex;
            align-items: center;
          }
        }
      }

      .login-button {
        width: 100%;
        height: 44px;
        font-size: 16px;
        letter-spacing: 2px;
        background: linear-gradient(45deg, #409eff, #79bbff);
        border: none;
        transition: all 0.3s;
        margin-top: 10px;

        &:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        &:active {
          transform: translateY(0);
        }
      }

      .register-tip {
        text-align: center;
        margin-top: 20px;
        color: #606266;
        font-size: 14px;

        .el-link {
          margin-left: 5px;
        }
      }
    }
  }
}

.mobile-auth-header {
  width: min(450px, 90%);
  display: none;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  z-index: 1;

  .nav-icon {
    width: 42px;
    height: 42px;
    border: 1px solid #111;
    border-radius: 10px;
    background-color: transparent;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;

    span {
      display: block;
      width: 20px;
      height: 2px;
      background-color: #111;
    }

    &.profile {
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 0;

      :deep(.el-icon) {
        color: #111;
      }
    }
  }

  .mobile-title {
    text-align: center;
    flex: 1;

    .title-text {
      margin: 0;
      letter-spacing: 0.2em;
      font-size: 18px;
      color: #111;
    }

    .subtitle {
      margin: 4px 0 0;
      font-size: 12px;
      color: #7a7a7a;
    }
  }
}

@media (max-width: 480px) {
  .login-card {
    padding: 24px;
    width: 85%;

    .card-header {
      h1 {
        font-size: 20px;
      }

      p {
        font-size: 13px;
      }
    }
  }
}

@media (max-width: 768px) {
  .login-container {
    height: auto;
    min-height: 100vh;
    padding: 24px 0 40px;
    background-color: #f7f7f7;

    .login-background {
      display: none;
    }
  }

  .login-card {
    width: 90%;
    max-width: 450px;
    background: #ffffff;
    border-radius: 14px;
    box-shadow: none;
    border: 1px solid #dedede;
    padding: 24px;
    transform: none;
  }

  .mobile-auth-header {
    display: flex;
  }

  .login-button {
    background: #111 !important;
    border: 1px solid #111 !important;
  }
}
</style>
