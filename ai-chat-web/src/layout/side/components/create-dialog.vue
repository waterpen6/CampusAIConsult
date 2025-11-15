<script setup>
import { useHistoryStore } from '@/stores';
import { useI18n } from 'vue-i18n';

const historyStore = useHistoryStore();
const { t } = useI18n();
</script>

<template>
  <div class="chat-starter" @click="historyStore.createNewChat()">
    <div class="bubble-container">
      <div class="main-bubble">
        <div class="inner-bubble"></div>
        <div class="add-icon">+</div>
      </div>
    </div>
    <span class="action-text">{{ t('layout.newChat') }}</span>
  </div>
</template>

<style scoped lang="scss">
.chat-starter {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: 12px $spacing-md;
  cursor: pointer;
  background: $color-bg-card;
  border-radius: $radius-md;
  border: 1px solid $color-border;
  margin: 0 $spacing-sm;
  transition: all $transition-base;
  box-shadow: $shadow-sm;

  &:hover {
    transform: translateX(4px);
    background: $color-bg-hover;
    box-shadow: $shadow-md;
    border-color: $color-primary-light;

    .main-bubble {
      background: $color-primary-hover;
      transform: scale(1.05);
    }

    .action-text {
      color: $color-primary-deep;
    }
  }

  &:active {
    transform: translateX(2px) scale(0.98);
    transition-duration: 0.1s;
  }

  .bubble-container {
    position: relative;
    width: 2.8rem;
    height: 2.8rem;
    flex-shrink: 0;

    .main-bubble {
      position: relative;
      width: 100%;
      height: 100%;
      background: $color-primary;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all $transition-base;
      box-shadow: $shadow-sm;

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.2) 100%);
        border-radius: 50%;
      }

      .inner-bubble {
        width: 1.4rem;
        height: 1.4rem;
        background: rgba(255, 255, 255, 0.95);
        border-radius: 30%;
        transform: rotate(45deg);
      }

      .add-icon {
        position: absolute;
        color: $color-primary;
        font-size: 1.5rem;
        font-weight: 300;
        transform: rotate(0deg);
      }
    }
  }

  .action-text {
    font-size: 1rem;
    font-weight: 500;
    color: $color-primary;
    letter-spacing: 0.02em;
    transition: color $transition-base;
  }
}
</style>
