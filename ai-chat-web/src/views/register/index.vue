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
          <div class="header-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M8.5 11C10.7091 11 12.5 9.20914 12.5 7C12.5 4.79086 10.7091 3 8.5 3C6.29086 3 4.5 4.79086 4.5 7C4.5 9.20914 6.29086 11 8.5 11Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M20 8V14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M23 11H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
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
            <span class="button-text">{{ t('auth.register') }}</span>
            <div class="button-ripple"></div>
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
        <div class="growth-icon-wrapper">
          <svg class="growth-icon" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="treeGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" style="stop-color:rgba(255,255,255,0.6);stop-opacity:1" />
                <stop offset="100%" style="stop-color:rgba(255,255,255,0.95);stop-opacity:1" />
              </linearGradient>
              <filter id="treeGlow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5">
              <animate attributeName="r" values="90;93;90" dur="4s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.2;0.35;0.2" dur="4s" repeatCount="indefinite"/>
            </circle>

            <g filter="url(#treeGlow)" fill="url(#treeGradient)">
              <rect x="92" y="130" width="16" height="45" rx="2" opacity="0.85">
                <animate attributeName="height" values="45;48;45" dur="3s" repeatCount="indefinite"/>
              </rect>

              <ellipse cx="100" cy="100" rx="45" ry="35" opacity="0.7">
                <animate attributeName="ry" values="35;38;35" dur="3.5s" repeatCount="indefinite"/>
                <animate attributeName="rx" values="45;42;45" dur="3.5s" repeatCount="indefinite"/>
              </ellipse>

              <ellipse cx="100" cy="85" rx="38" ry="30" opacity="0.8">
                <animate attributeName="ry" values="30;33;30" dur="4s" repeatCount="indefinite"/>
              </ellipse>

              <ellipse cx="100" cy="72" rx="28" ry="22" opacity="0.9">
                <animate attributeName="ry" values="22;25;22" dur="4.5s" repeatCount="indefinite"/>
              </ellipse>

              <circle cx="75" cy="95" r="4" opacity="0.9">
                <animate attributeName="opacity" values="0.9;1;0.9" dur="2s" repeatCount="indefinite"/>
              </circle>
              <circle cx="125" cy="95" r="4" opacity="0.9">
                <animate attributeName="opacity" values="0.9;1;0.9" dur="2s" begin="0.5s" repeatCount="indefinite"/>
              </circle>
              <circle cx="100" cy="105" r="4" opacity="0.9">
                <animate attributeName="opacity" values="0.9;1;0.9" dur="2s" begin="1s" repeatCount="indefinite"/>
              </circle>
              <circle cx="85" cy="80" r="3" opacity="0.85">
                <animate attributeName="opacity" values="0.85;1;0.85" dur="2.2s" repeatCount="indefinite"/>
              </circle>
              <circle cx="115" cy="80" r="3" opacity="0.85">
                <animate attributeName="opacity" values="0.85;1;0.85" dur="2.2s" begin="0.7s" repeatCount="indefinite"/>
              </circle>
            </g>

            <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1" stroke-dasharray="3,8">
              <animateTransform attributeName="transform" type="rotate" from="360 100 100" to="0 100 100" dur="35s" repeatCount="indefinite"/>
            </circle>
          </svg>
        </div>

        <h1 class="brand-title">Join Us</h1>
        <p class="brand-subtitle">{{ t('auth.registerNow') }}</p>

        <div class="decoration-area">
          <div class="particle particle-1"></div>
          <div class="particle particle-2"></div>
          <div class="particle particle-3"></div>
          <div class="particle particle-4"></div>
          <div class="particle particle-5"></div>
          <div class="particle particle-6"></div>
          <div class="particle particle-7"></div>
          <div class="particle particle-8"></div>

          <div class="glow-orb orb-1"></div>
          <div class="glow-orb orb-2"></div>
          <div class="glow-orb orb-3"></div>

          <svg class="flow-lines" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
            <path d="M 50 200 Q 150 150, 250 200 T 450 200" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2">
              <animate attributeName="d"
                values="M 50 200 Q 150 150, 250 200 T 450 200;
                        M 50 200 Q 150 250, 250 200 T 450 200;
                        M 50 200 Q 150 150, 250 200 T 450 200"
                dur="9s" repeatCount="indefinite"/>
            </path>
            <path d="M 50 250 Q 150 200, 250 250 T 450 250" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2">
              <animate attributeName="d"
                values="M 50 250 Q 150 200, 250 250 T 450 250;
                        M 50 250 Q 150 300, 250 250 T 450 250;
                        M 50 250 Q 150 200, 250 250 T 450 250"
                dur="11s" repeatCount="indefinite"/>
            </path>
          </svg>

          <div class="grid-pattern"></div>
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
      text-align: center;

      .header-icon {
        width: 52px;
        height: 52px;
        margin: 0 auto $spacing-md;
        color: $color-primary;
        animation: icon-pulse 2.2s ease-in-out infinite;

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

    .growth-icon-wrapper {
      width: 180px;
      height: 180px;
      margin: 0 auto $spacing-lg;
      position: relative;
      animation: icon-breathe 5s ease-in-out infinite;

      .growth-icon {
        width: 100%;
        height: 100%;
        filter: drop-shadow(0 0 25px rgba(255, 255, 255, 0.5));
      }
    }

    .brand-title {
      font-size: 4rem;
      font-weight: 700;
      margin: 0 0 $spacing-md;
      letter-spacing: 0.05em;
      background: linear-gradient(to bottom, white, rgba(255, 255, 255, 0.8));
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: pulse-glow 4s ease-in-out infinite;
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
          animation: particle-float #{9 + random(4)}s ease-in-out infinite;
          animation-delay: #{$i * 0.6}s;
        }
      }
    }

    .glow-orb {
      position: absolute;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.35), transparent 70%);
      filter: blur(35px);

      &.orb-1 {
        width: 280px;
        height: 280px;
        top: 12%;
        left: 8%;
        animation: orb-float-1 22s ease-in-out infinite;
      }

      &.orb-2 {
        width: 220px;
        height: 220px;
        bottom: 18%;
        right: 10%;
        animation: orb-float-2 17s ease-in-out infinite;
      }

      &.orb-3 {
        width: 160px;
        height: 160px;
        top: 48%;
        right: 45%;
        animation: orb-float-3 20s ease-in-out infinite;
      }
    }

    .flow-lines {
      position: absolute;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      opacity: 0.65;
    }

    .grid-pattern {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
      background-size: 80px 80px;
      animation: grid-move 35s linear infinite;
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
    text-shadow: 0 0 35px rgba(255, 255, 255, 0.65);
  }
}

@keyframes icon-breathe {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.06);
  }
}

@keyframes particle-float {
  0% {
    opacity: 0;
    transform: translateY(0) scale(0);
  }
  15% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-110px) scale(1);
  }
}

@keyframes orb-float-1 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(25px, -25px) scale(1.08);
  }
  66% {
    transform: translate(-18px, 18px) scale(0.92);
  }
}

@keyframes orb-float-2 {
  0%, 100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(-35px, -22px);
  }
}

@keyframes orb-float-3 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(20px, -20px) scale(1.25);
  }
}

@keyframes grid-move {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(80px);
  }
}

@keyframes icon-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.85;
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
