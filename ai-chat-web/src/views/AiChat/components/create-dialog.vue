<script setup>
import { MagicStick, Plus } from '@element-plus/icons-vue';
import { useHistoryStore } from '@/stores/index.js';
import { useI18n } from 'vue-i18n';

const historyStore = useHistoryStore();
const { t } = useI18n();
</script>

<template>
  <div class="create-new-prompt">
    <div class="prompt-container">
      <div class="icon-box">
        <el-icon class="sparkle-icon"><MagicStick /></el-icon>
      </div>
      <h2 class="prompt-title">{{ t('chat.emptyPromptTitle') }}</h2>
      <p class="prompt-description">
        {{ t('chat.emptyPromptDescriptionLine1') }}<br />
        {{ t('chat.emptyPromptDescriptionLine2') }}
      </p>
      <el-button type="primary" class="start-button" @click="historyStore.createNewChat()">
        <el-icon class="icon-left"><Plus /></el-icon>
        {{ t('chat.startConversation') }}
      </el-button>
    </div>
    <div class="floating-elements">
      <div class="floating-circle circle-1"></div>
      <div class="floating-circle circle-2"></div>
      <div class="floating-circle circle-3"></div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.create-new-prompt {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-height: 70vh;
  position: relative;
  overflow: hidden;
  padding: $spacing-md;

  .prompt-container {
    max-width: 500px;
    padding: 40px;
    background: rgba($color-bg-card, 0.95);
    border-radius: 20px;
    box-shadow: $shadow-lg;
    backdrop-filter: blur(8px);
    border: 1px solid $color-border;
    position: relative;
    z-index: 2;
    transform: translateY(0);
    transition: transform $transition-slow;

    .icon-box {
      margin: 0 auto $spacing-md;
      background: $color-primary;
      width: 100px;
      height: 100px;
      border-radius: $spacing-md;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: $shadow-md;
      transition: all $transition-slow;

      &:hover {
        transform: scale(1.05) rotate(5deg);
        background: $color-primary-hover;
      }

      .sparkle-icon {
        font-size: 48px;
        color: $color-bg-card;
      }
    }

    .prompt-title {
      font-size: 28px;
      color: $color-text-primary;
      margin-bottom: $spacing-sm;
      font-weight: 700;
    }

    .prompt-description {
      color: $color-text-secondary;
      line-height: 1.8;
      margin-bottom: $spacing-lg;
      font-size: 16px;
    }

    .start-button {
      padding: 14px 36px;
      font-size: 16px;
      font-weight: 500;
      border-radius: $radius-md;
      transition: all $transition-base;
      background: $color-primary;
      border: none;
      box-shadow: $shadow-md;
      color: $color-bg-card;

      .icon-left {
        margin-right: $spacing-xs;
        font-size: 18px;
      }

      &:hover {
        transform: translateY(-3px);
        background: $color-primary-hover;
        box-shadow: $shadow-lg;
      }

      &:active {
        transform: translateY(0);
      }
    }
  }

  .floating-elements {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    z-index: 1;

    .floating-circle {
      position: absolute;
      border-radius: 50%;
      opacity: 0.08;
      filter: blur(40px);
      animation: float 15s infinite ease-in-out;
    }

    .circle-1 {
      width: 300px;
      height: 300px;
      background: $color-primary;
      top: 20%;
      left: 10%;
      animation-delay: 0s;
    }

    .circle-2 {
      width: 200px;
      height: 200px;
      background: $color-primary-light;
      bottom: 15%;
      right: 10%;
      animation-delay: 2s;
    }

    .circle-3 {
      width: 150px;
      height: 150px;
      background: $color-primary-hover;
      top: 60%;
      left: 30%;
      animation-delay: 4s;
    }
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
  }
}
</style>
