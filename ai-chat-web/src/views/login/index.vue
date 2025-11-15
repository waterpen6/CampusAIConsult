<script setup>
import { computed, ref } from 'vue'
import { userLoginService, getUserProfile } from '@/api/user'
import { Lock, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores'
import emitter from '@/utils/EventEmitter'
import { useI18n } from 'vue-i18n'

const userStore = useUserStore()
const { t } = useI18n()
const formModel = ref({
  username: 'admin',
  password: 'admin',
  keepLoginStatus: true,
})

const formRef = ref(null)
const loading = ref(false)

const requiredFieldLabel = computed(() => t('auth.username') + ' / ' + t('auth.password'))

const fetchProfile = async () => {
  try {
    const profileRes = await getUserProfile()
    if (profileRes.code === 1 && profileRes.data) {
      userStore.setUserInfo(profileRes.data)
    }
  } catch (error) {
    // ignore profile fetch error
  }
}

const onSubmit = async () => {
  if (formModel.value.username === '' || formModel.value.password === '') {
    ElMessage({ type: 'error', message: t('validation.required', { field: requiredFieldLabel.value }) })
    return
  }
  if (loading.value) {
    return
  }
  loading.value = true
  try {
    const res = await userLoginService(formModel.value)
    if (res.code === 1) {
      ElMessage.success(t('auth.loginSuccess'))
      userStore.setToken(res.data)
      await fetchProfile()
      emitter.emit('ROUTE_CHANGE', { path: '/' })
    } else {
      ElMessage.error(res.msg)
    }
  } catch (error) {
    ElMessage.error(t('auth.loginFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-container">
    <div class="auth-left">
      <div class="brand-section">
        <h1 class="brand-title">Campus AI</h1>
        <p class="brand-subtitle">{{ t('auth.loginNow') }}</p>

        <div class="decoration-area">
          <div class="floating-shape shape-1"></div>
          <div class="floating-shape shape-2"></div>
          <div class="floating-shape shape-3"></div>
          <div class="grid-pattern"></div>
        </div>
      </div>
    </div>

    <div class="auth-right">
      <div class="form-container">
        <div class="form-header">
          <h2>{{ t('auth.login') }}</h2>
          <p>{{ t('auth.loginNow') }}</p>
        </div>

        <el-form ref="formRef" :model="formModel" class="auth-form">
          <el-form-item>
            <el-input
              v-model="formModel.username"
              :prefix-icon="User"
              :placeholder="t('auth.usernamePlaceholder')"
              size="large"
            />
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="formModel.password"
              :prefix-icon="Lock"
              :placeholder="t('auth.passwordPlaceholder')"
              type="password"
              show-password
              size="large"
            />
          </el-form-item>

          <el-form-item>
            <el-checkbox v-model="formModel.keepLoginStatus">
              {{ t('auth.rememberMe') }}
            </el-checkbox>
          </el-form-item>

          <el-button
            class="submit-button"
            type="primary"
            size="large"
            :loading="loading"
            @click="onSubmit"
          >
            {{ t('auth.login') }}
          </el-button>

          <div class="form-footer">
            <span>{{ t('auth.noAccount') }}</span>
            <el-link type="primary" @click="emitter.emit('ROUTE_CHANGE', { path: '/register' })">
              {{ t('auth.registerNow') }}
            </el-link>
          </div>
        </el-form>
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
  flex: 0 0 45%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg,
    rgba($color-primary, 0.95) 0%,
    rgba($color-primary-hover, 0.9) 50%,
    rgba($color-primary-deep, 0.85) 100%
  );
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
    background-size: 50px 50px;
    animation: grid-flow 20s linear infinite;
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
      letter-spacing: -0.02em;
      background: linear-gradient(to right, white, rgba(255, 255, 255, 0.8));
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: title-glow 3s ease-in-out infinite;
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

    .floating-shape {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);

      &.shape-1 {
        width: 300px;
        height: 300px;
        top: 10%;
        right: 10%;
        animation: float-1 20s ease-in-out infinite;
      }

      &.shape-2 {
        width: 200px;
        height: 200px;
        bottom: 20%;
        left: 15%;
        animation: float-2 15s ease-in-out infinite;
      }

      &.shape-3 {
        width: 150px;
        height: 150px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        animation: float-3 18s ease-in-out infinite;
      }
    }

    .grid-pattern {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
      background-size: 100px 100px;
      animation: grid-move 30s linear infinite;
    }
  }
}

.auth-right {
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
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(ellipse at top right, rgba($color-primary, 0.03), transparent 50%);
    pointer-events: none;
  }

  .form-container {
    width: 100%;
    max-width: 420px;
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
        margin-bottom: $spacing-lg;

        &:last-of-type {
          margin-bottom: $spacing-md;
        }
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

      :deep(.el-checkbox) {
        .el-checkbox__label {
          color: $color-text-secondary;
          font-size: 0.875rem;
        }

        .el-checkbox__inner {
          border-color: $color-border;
        }

        &.is-checked .el-checkbox__inner {
          background-color: $color-primary;
          border-color: $color-primary;
        }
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

@keyframes grid-flow {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(50px, 50px);
  }
}

@keyframes title-glow {
  0%, 100% {
    text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
  }
  50% {
    text-shadow: 0 0 40px rgba(255, 255, 255, 0.8);
  }
}

@keyframes float-1 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(30px, -30px) scale(1.1);
  }
}

@keyframes float-2 {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  50% {
    transform: translate(-20px, 20px) rotate(180deg);
  }
}

@keyframes float-3 {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
  }
}

@keyframes grid-move {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(100px);
  }
}

@media (max-width: 1024px) {
  .auth-left {
    flex: 0 0 40%;

    .brand-section .brand-title {
      font-size: 3rem;
    }
  }
}

@media (max-width: 768px) {
  .auth-container {
    flex-direction: column;
  }

  .auth-left {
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

    .decoration-area .floating-shape {
      &.shape-1 {
        width: 200px;
        height: 200px;
      }

      &.shape-2 {
        width: 150px;
        height: 150px;
      }

      &.shape-3 {
        width: 100px;
        height: 100px;
      }
    }
  }

  .auth-right {
    padding: $spacing-lg;

    .form-container {
      max-width: 100%;

      .form-header h2 {
        font-size: 1.5rem;
      }
    }
  }
}
</style>
