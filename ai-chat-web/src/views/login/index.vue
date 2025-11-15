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
        <!-- AI 图标 -->
        <div class="ai-icon-wrapper">
          <svg class="ai-icon" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="brainGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:rgba(255,255,255,0.9);stop-opacity:1" />
                <stop offset="100%" style="stop-color:rgba(255,255,255,0.6);stop-opacity:1" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            <!-- 外圈 -->
            <circle cx="100" cy="100" r="85" fill="none" stroke="url(#brainGradient)" stroke-width="2" opacity="0.3">
              <animate attributeName="r" values="85;88;85" dur="3s" repeatCount="indefinite"/>
            </circle>

            <!-- 中心脑部图标 -->
            <g filter="url(#glow)" fill="url(#brainGradient)">
              <!-- 左半脑 -->
              <path d="M 70 100 Q 65 80, 75 65 Q 85 55, 95 60 Q 100 65, 100 75 Q 95 85, 90 90 Q 85 95, 80 95 Q 75 100, 70 100 Z" opacity="0.9">
                <animate attributeName="d"
                  values="M 70 100 Q 65 80, 75 65 Q 85 55, 95 60 Q 100 65, 100 75 Q 95 85, 90 90 Q 85 95, 80 95 Q 75 100, 70 100 Z;
                          M 70 100 Q 65 78, 75 63 Q 85 53, 95 58 Q 100 63, 100 73 Q 95 83, 90 88 Q 85 93, 80 93 Q 75 100, 70 100 Z;
                          M 70 100 Q 65 80, 75 65 Q 85 55, 95 60 Q 100 65, 100 75 Q 95 85, 90 90 Q 85 95, 80 95 Q 75 100, 70 100 Z"
                  dur="4s" repeatCount="indefinite"/>
              </path>

              <!-- 右半脑 -->
              <path d="M 130 100 Q 135 80, 125 65 Q 115 55, 105 60 Q 100 65, 100 75 Q 105 85, 110 90 Q 115 95, 120 95 Q 125 100, 130 100 Z" opacity="0.9">
                <animate attributeName="d"
                  values="M 130 100 Q 135 80, 125 65 Q 115 55, 105 60 Q 100 65, 100 75 Q 105 85, 110 90 Q 115 95, 120 95 Q 125 100, 130 100 Z;
                          M 130 100 Q 135 78, 125 63 Q 115 53, 105 58 Q 100 63, 100 73 Q 105 83, 110 88 Q 115 93, 120 93 Q 125 100, 130 100 Z;
                          M 130 100 Q 135 80, 125 65 Q 115 55, 105 60 Q 100 65, 100 75 Q 105 85, 110 90 Q 115 95, 120 95 Q 125 100, 130 100 Z"
                  dur="4s" repeatCount="indefinite"/>
              </path>

              <!-- 神经连接点 -->
              <circle cx="80" cy="75" r="3">
                <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite"/>
              </circle>
              <circle cx="120" cy="75" r="3">
                <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" begin="0.5s" repeatCount="indefinite"/>
              </circle>
              <circle cx="100" cy="85" r="3">
                <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" begin="1s" repeatCount="indefinite"/>
              </circle>

              <!-- 神经连接线 -->
              <line x1="80" y1="75" x2="100" y2="85" stroke="url(#brainGradient)" stroke-width="1.5" opacity="0.5"/>
              <line x1="120" y1="75" x2="100" y2="85" stroke="url(#brainGradient)" stroke-width="1.5" opacity="0.5"/>
            </g>

            <!-- 外围轨道 -->
            <circle cx="100" cy="100" r="75" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1" stroke-dasharray="5,10">
              <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="30s" repeatCount="indefinite"/>
            </circle>
          </svg>
        </div>

        <h1 class="brand-title">Campus AI</h1>
        <p class="brand-subtitle">{{ t('auth.loginNow') }}</p>

        <div class="decoration-area">
          <!-- 粒子效果 -->
          <div class="particle particle-1"></div>
          <div class="particle particle-2"></div>
          <div class="particle particle-3"></div>
          <div class="particle particle-4"></div>
          <div class="particle particle-5"></div>
          <div class="particle particle-6"></div>
          <div class="particle particle-7"></div>
          <div class="particle particle-8"></div>

          <!-- 发光光晕 -->
          <div class="glow-orb orb-1"></div>
          <div class="glow-orb orb-2"></div>
          <div class="glow-orb orb-3"></div>

          <!-- 流动线条 -->
          <svg class="flow-lines" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
            <path d="M 50 200 Q 150 150, 250 200 T 450 200" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2">
              <animate attributeName="d"
                values="M 50 200 Q 150 150, 250 200 T 450 200;
                        M 50 200 Q 150 250, 250 200 T 450 200;
                        M 50 200 Q 150 150, 250 200 T 450 200"
                dur="8s" repeatCount="indefinite"/>
            </path>
            <path d="M 50 250 Q 150 200, 250 250 T 450 250" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2">
              <animate attributeName="d"
                values="M 50 250 Q 150 200, 250 250 T 450 250;
                        M 50 250 Q 150 300, 250 250 T 450 250;
                        M 50 250 Q 150 200, 250 250 T 450 250"
                dur="10s" repeatCount="indefinite"/>
            </path>
          </svg>

          <!-- 网格图案 -->
          <div class="grid-pattern"></div>
        </div>
      </div>
    </div>

    <div class="auth-right">
      <div class="form-container">
        <div class="form-header">
          <div class="header-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor" opacity="0.3"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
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
            <span class="button-text">{{ t('auth.login') }}</span>
            <div class="button-ripple"></div>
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

    .ai-icon-wrapper {
      width: 180px;
      height: 180px;
      margin: 0 auto $spacing-lg;
      position: relative;
      animation: icon-breathe 6s ease-in-out infinite;

      .ai-icon {
        width: 100%;
        height: 100%;
        filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.5));
      }
    }

    .brand-title {
      font-size: 3.5rem;
      font-weight: 700;
      margin: 0 0 $spacing-md;
      letter-spacing: -0.02em;
      background: linear-gradient(to right, white, rgba(255, 255, 255, 0.8));
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: title-glow 3s ease-in-out infinite;
      text-shadow: 0 0 40px rgba(255, 255, 255, 0.3);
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

    .particle {
      position: absolute;
      width: 4px;
      height: 4px;
      background: white;
      border-radius: 50%;
      opacity: 0;
      box-shadow: 0 0 10px rgba(255, 255, 255, 0.8);

      @for $i from 1 through 8 {
        &.particle-#{$i} {
          left: random(100) * 1%;
          top: random(100) * 1%;
          animation: particle-float #{8 + random(4)}s ease-in-out infinite;
          animation-delay: #{$i * 0.5}s;
        }
      }
    }

    .glow-orb {
      position: absolute;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.4), transparent 70%);
      filter: blur(30px);

      &.orb-1 {
        width: 300px;
        height: 300px;
        top: 10%;
        right: 10%;
        animation: orb-float-1 20s ease-in-out infinite;
      }

      &.orb-2 {
        width: 200px;
        height: 200px;
        bottom: 20%;
        left: 15%;
        animation: orb-float-2 15s ease-in-out infinite;
      }

      &.orb-3 {
        width: 150px;
        height: 150px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        animation: orb-float-3 18s ease-in-out infinite;
      }
    }

    .flow-lines {
      position: absolute;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      opacity: 0.6;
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
      text-align: center;

      .header-icon {
        width: 48px;
        height: 48px;
        margin: 0 auto $spacing-md;
        color: $color-primary;
        animation: icon-pulse 2s ease-in-out infinite;

        svg {
          width: 100%;
          height: 100%;
        }
      }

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
          box-shadow: 0 0 0 4px rgba($color-primary, 0.05);
        }

        &.is-focus {
          border-color: $color-primary;
          box-shadow: 0 0 0 4px rgba($color-primary, 0.1),
                      0 0 20px rgba($color-primary, 0.2);
          animation: input-glow 1.5s ease-in-out;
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

        .button-text {
          position: relative;
          z-index: 2;
        }

        .button-ripple {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.3);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        &:hover .button-ripple {
          width: 300px;
          height: 300px;
        }

        &:hover {
          background: $color-primary-hover;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba($color-primary, 0.4),
                      0 0 40px rgba($color-primary, 0.2);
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
          position: relative;

          &::after {
            content: '';
            position: absolute;
            bottom: -2px;
            left: 0;
            width: 0;
            height: 2px;
            background: $color-primary;
            transition: width $transition-base;
          }

          &:hover::after {
            width: 100%;
          }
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
    filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.5));
  }
  50% {
    filter: drop-shadow(0 0 40px rgba(255, 255, 255, 0.8));
  }
}

@keyframes icon-breathe {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes icon-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

@keyframes particle-float {
  0% {
    opacity: 0;
    transform: translateY(0) scale(0);
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-100px) scale(1);
  }
}

@keyframes orb-float-1 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(30px, -30px) scale(1.1);
  }
  66% {
    transform: translate(-20px, 20px) scale(0.9);
  }
}

@keyframes orb-float-2 {
  0%, 100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(-40px, -20px);
  }
}

@keyframes orb-float-3 {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    transform: translate(-50%, -50%) scale(1.3);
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

@keyframes input-glow {
  0%, 100% {
    box-shadow: 0 0 0 4px rgba($color-primary, 0.1),
                0 0 20px rgba($color-primary, 0.2);
  }
  50% {
    box-shadow: 0 0 0 6px rgba($color-primary, 0.15),
                0 0 30px rgba($color-primary, 0.3);
  }
}

@media (max-width: 1024px) {
  .auth-left {
    flex: 0 0 40%;

    .brand-section {
      .ai-icon-wrapper {
        width: 140px;
        height: 140px;
      }

      .brand-title {
        font-size: 3rem;
      }
    }
  }
}

@media (max-width: 768px) {
  .auth-container {
    flex-direction: column;
  }

  .auth-left {
    flex: 0 0 auto;
    min-height: 45vh;
    padding: $spacing-xl;

    .brand-section {
      padding: $spacing-md;

      .ai-icon-wrapper {
        width: 120px;
        height: 120px;
      }

      .brand-title {
        font-size: 2.5rem;
      }

      .brand-subtitle {
        font-size: 1rem;
      }
    }
  }

  .auth-right {
    padding: $spacing-lg;

    .form-container {
      max-width: 100%;

      .form-header {
        .header-icon {
          width: 40px;
          height: 40px;
        }

        h2 {
          font-size: 1.5rem;
        }
      }
    }
  }
}
</style>
