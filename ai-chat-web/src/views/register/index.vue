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
  <div class="auth-container">
    <div class="auth-left">
      <div class="form-container">
        <div class="form-header">
          <h2>{{ t('auth.register') }}</h2>
          <p>{{ t('auth.registerNow') }}</p>
        </div>

        <el-form ref="formRef" :model="formModel" :rules="rules" class="auth-form">
          <el-form-item prop="username">
            <el-input
              v-model="formModel.username"
              :prefix-icon="User"
              :placeholder="t('auth.usernamePlaceholder')"
              size="large"
            />
          </el-form-item>

          <el-form-item prop="email">
            <el-input
              v-model="formModel.email"
              :prefix-icon="Message"
              :placeholder="t('auth.emailPlaceholder')"
              size="large"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="formModel.password"
              :prefix-icon="Lock"
              :placeholder="t('auth.passwordPlaceholder')"
              type="password"
              show-password
              size="large"
            />
          </el-form-item>

          <el-form-item prop="confirmPassword">
            <el-input
              v-model="formModel.confirmPassword"
              :prefix-icon="Lock"
              :placeholder="t('auth.confirmPassword')"
              type="password"
              show-password
              size="large"
            />
          </el-form-item>

          <el-button
            class="submit-button"
            type="primary"
            size="large"
            :loading="loading"
            @click="onSubmit"
          >
            {{ t('auth.register') }}
          </el-button>

          <div class="form-footer">
            <span>{{ t('auth.hasAccount') }}</span>
            <el-link type="primary" @click="showLogin">{{ t('auth.loginNow') }}</el-link>
          </div>
        </el-form>
      </div>
    </div>

    <div class="auth-right">
      <div class="brand-section">
        <h1 class="brand-title">Join Us</h1>
        <p class="brand-subtitle">{{ t('auth.registerNow') }}</p>

        <div class="decoration-area">
          <div class="hexagon hex-1"></div>
          <div class="hexagon hex-2"></div>
          <div class="hexagon hex-3"></div>
          <div class="hexagon hex-4"></div>
          <div class="hexagon hex-5"></div>
          <div class="dot-pattern"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.auth-container {
  display: flex;
  min-height: 100vh;
  background: $color-bg-base;
  overflow: hidden;
}

.auth-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl;
  background: $color-bg-base;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(ellipse at top left, rgba($color-primary, 0.03), transparent 50%);
    pointer-events: none;
  }

  .form-container {
    width: 100%;
    max-width: 460px;
    position: relative;
    z-index: 1;

    .form-header {
      margin-bottom: $spacing-xl;

      h2 {
        font-size: 2rem;
        font-weight: 600;
        color: $color-text-primary;
        margin: 0 0 $spacing-xs;
        letter-spacing: -0.01em;
      }

      p {
        font-size: 0.9375rem;
        color: $color-text-secondary;
        margin: 0;
      }
    }

    .auth-form {
      .el-form-item {
        margin-bottom: $spacing-md;
      }

      :deep(.el-input__wrapper) {
        padding: $spacing-sm $spacing-md;
        background: $color-bg-card;
        border: 1px solid $color-border;
        border-radius: $radius-md;
        box-shadow: none;
        transition: all $transition-base;

        &:hover {
          border-color: $color-primary-light;
        }

        &.is-focus {
          border-color: $color-primary;
          box-shadow: 0 0 0 3px rgba($color-primary, 0.1);
        }
      }

      :deep(.el-input__inner) {
        color: $color-text-primary;
        font-size: 0.9375rem;

        &::placeholder {
          color: $color-text-placeholder;
        }
      }

      :deep(.el-form-item__error) {
        font-size: 0.75rem;
      }

      .submit-button {
        width: 100%;
        height: 48px;
        font-size: 1rem;
        font-weight: 500;
        background: $color-primary;
        border: none;
        border-radius: $radius-md;
        letter-spacing: 0.02em;
        transition: all $transition-base;
        margin-top: $spacing-md;
        position: relative;
        overflow: hidden;

        &::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        &:hover::before {
          width: 300px;
          height: 300px;
        }

        &:hover {
          background: $color-primary-hover;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba($color-primary, 0.3);
        }

        &:active {
          transform: translateY(0);
        }
      }

      .form-footer {
        text-align: center;
        margin-top: $spacing-lg;
        font-size: 0.875rem;
        color: $color-text-secondary;

        .el-link {
          margin-left: $spacing-xs;
          font-weight: 500;
        }
      }
    }
  }
}

.auth-right {
  flex: 0 0 45%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(225deg,
    rgba($color-primary-deep, 0.9) 0%,
    rgba($color-primary-hover, 0.85) 50%,
    rgba($color-primary, 0.8) 100%
  );
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background:
      repeating-linear-gradient(0deg,
        transparent,
        transparent 2px,
        rgba(255, 255, 255, 0.03) 2px,
        rgba(255, 255, 255, 0.03) 4px
      );
    animation: line-move 20s linear infinite;
  }

  .brand-section {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: $spacing-xl;
    color: white;

    .brand-title {
      font-size: 4rem;
      font-weight: 700;
      margin: 0 0 $spacing-md;
      letter-spacing: 0.05em;
      background: linear-gradient(to bottom, white, rgba(255, 255, 255, 0.7));
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: pulse-glow 4s ease-in-out infinite;
    }

    .brand-subtitle {
      font-size: 1.25rem;
      margin: 0;
      opacity: 0.9;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
  }

  .decoration-area {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;

    .hexagon {
      position: absolute;
      width: 100px;
      height: 100px;
      background: rgba(255, 255, 255, 0.05);
      clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
      border: 1px solid rgba(255, 255, 255, 0.1);

      &.hex-1 {
        width: 180px;
        height: 180px;
        top: 5%;
        right: 8%;
        animation: hex-float-1 25s ease-in-out infinite;
      }

      &.hex-2 {
        width: 120px;
        height: 120px;
        bottom: 15%;
        left: 10%;
        animation: hex-float-2 20s ease-in-out infinite;
      }

      &.hex-3 {
        width: 90px;
        height: 90px;
        top: 40%;
        left: 15%;
        animation: hex-float-3 18s ease-in-out infinite;
      }

      &.hex-4 {
        width: 140px;
        height: 140px;
        bottom: 25%;
        right: 12%;
        animation: hex-float-4 22s ease-in-out infinite;
      }

      &.hex-5 {
        width: 70px;
        height: 70px;
        top: 20%;
        left: 40%;
        animation: hex-float-5 16s ease-in-out infinite;
      }
    }

    .dot-pattern {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(circle, rgba(255, 255, 255, 0.15) 1px, transparent 1px);
      background-size: 30px 30px;
      animation: dot-drift 40s linear infinite;
    }
  }
}

@keyframes line-move {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(4px);
  }
}

@keyframes pulse-glow {
  0%, 100% {
    text-shadow: 0 0 20px rgba(255, 255, 255, 0.4);
  }
  50% {
    text-shadow: 0 0 30px rgba(255, 255, 255, 0.6);
  }
}

@keyframes hex-float-1 {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  33% {
    transform: translate(20px, -15px) rotate(120deg);
  }
  66% {
    transform: translate(-15px, 10px) rotate(240deg);
  }
}

@keyframes hex-float-2 {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  50% {
    transform: translate(-25px, -20px) rotate(180deg);
  }
}

@keyframes hex-float-3 {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg) scale(1);
  }
  50% {
    transform: translate(15px, 15px) rotate(120deg) scale(1.2);
  }
}

@keyframes hex-float-4 {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    transform: translate(10px, -10px) rotate(90deg);
  }
  75% {
    transform: translate(-10px, 10px) rotate(270deg);
  }
}

@keyframes hex-float-5 {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  50% {
    transform: translate(20px, 20px) rotate(180deg);
  }
}

@keyframes dot-drift {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(30px, 30px);
  }
}

@media (max-width: 1024px) {
  .auth-right {
    flex: 0 0 40%;

    .brand-section .brand-title {
      font-size: 3rem;
    }
  }
}

@media (max-width: 768px) {
  .auth-container {
    flex-direction: column-reverse;
  }

  .auth-left {
    flex: 1;
    padding: $spacing-lg;

    .form-container {
      max-width: 100%;

      .form-header h2 {
        font-size: 1.5rem;
      }
    }
  }

  .auth-right {
    flex: 0 0 auto;
    min-height: 40vh;
    padding: $spacing-xl;

    .brand-section {
      padding: $spacing-md;

      .brand-title {
        font-size: 2.5rem;
      }

      .brand-subtitle {
        font-size: 1rem;
      }
    }

    .decoration-area .hexagon {
      &.hex-1 {
        width: 140px;
        height: 140px;
      }

      &.hex-2 {
        width: 100px;
        height: 100px;
      }

      &.hex-3 {
        width: 70px;
        height: 70px;
      }

      &.hex-4 {
        width: 110px;
        height: 110px;
      }

      &.hex-5 {
        width: 50px;
        height: 50px;
      }
    }
  }
}
</style>
