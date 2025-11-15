<script setup>
import { onMounted, watch } from 'vue';
import { useHistoryStore, useUserStore } from '@/stores';
import MoreIcon from './MoreIcon.vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';

const historyStore = useHistoryStore();
const userStore = useUserStore();
const { groupedItems, chatId, scrollbarRef, historyChat, isLoading } = storeToRefs(historyStore);
const { token } = storeToRefs(userStore);
const { t } = useI18n();

const ensureHistoryLoaded = async () => {
  if (token.value && !isLoading.value) {
    await historyStore.loadHistory();
  } else if (!token.value) {
    historyStore.resetStore();
  }
};

onMounted(async () => {
  if (token.value && historyChat.value.length === 0) {
    await ensureHistoryLoaded();
  }
});

watch(
  token,
  async (val, prev) => {
    if (val && val !== prev) {
      await ensureHistoryLoaded();
    }
    if (!val) {
      historyStore.resetStore();
    }
  },
  { immediate: false },
);
</script>

<template>
  <el-scrollbar ref="scrollbarRef" class="history-scrollbar">
    <div v-for="(group, index) in groupedItems" :key="index" class="scrollbar-group">
      <h4>{{ t(`history.${group.key}`) }}</h4>
      <p
        v-for="item in group.items"
        :key="item.conversationId"
        @click="historyStore.switchChat(item.conversationId)"
        :class="['scrollbar-demo-item', { 'active-dialog': item.conversationId === chatId }]"
      >
        {{ item.messageTitle }}
        <MoreIcon :current-title="item.messageTitle" :conversation-id="item.conversationId" />
      </p>
    </div>
  </el-scrollbar>
</template>

<style scoped lang="scss">
.history-scrollbar {
  height: 100%;
  max-height: 100%;
}

.history-scrollbar :deep(.el-scrollbar__wrap) {
  max-height: 100%;
}

.el-scrollbar {
  padding: 0 $spacing-xs;
  background: transparent;

  :deep(.el-scrollbar__bar) {
    display: none !important;
  }

  :deep(.el-scrollbar__wrap) {
    scrollbar-width: none;
  }

  :deep(.el-scrollbar__wrap::-webkit-scrollbar) {
    width: 0;
    height: 0;
  }

  .scrollbar-group {
    margin-bottom: $spacing-md;
    background: $color-bg-card;
    border-radius: $radius-md;
    padding: $radius-md;
    box-shadow: $shadow-sm;
    border: 1px solid $color-divider;

    &:last-child {
      margin-bottom: $spacing-xs;
    }

    h4 {
      margin: 0 0 $radius-md 0;
      color: $color-text-secondary;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      display: flex;
      align-items: center;
      gap: $spacing-xs;
      padding: 6px $radius-md;
      background: $color-primary-light;
      border-radius: $radius-sm;
    }

    .scrollbar-demo-item {
      --accent-color: #{$color-primary};
      position: relative;
      display: flex;
      align-items: center;
      height: 44px;
      margin: $spacing-xs 0;
      padding: 0 $spacing-sm;
      color: $color-text-secondary;
      border-radius: $radius-sm;
      transition: all $transition-base;
      cursor: pointer;
      background: $color-bg-card;
      border: 1px solid $color-border;
      font-size: 0.9375rem;
      font-weight: 500;
      letter-spacing: 0.01em;

      &::before {
        content: '';
        position: absolute;
        left: -1px;
        top: 50%;
        transform: translateY(-50%);
        width: 3px;
        height: 0;
        background: var(--accent-color);
        border-radius: 0 2px 2px 0;
        transition: height $transition-base;
      }

      &:hover {
        transform: translateX(6px);
        background: $color-bg-hover;
        border-color: $color-primary-light;
        box-shadow: $shadow-md;

        &::before {
          height: 70%;
        }
      }

      &:active {
        transform: translateX(4px) scale(0.98);
      }

      &.active-dialog {
        --accent-color: #{$color-primary-deep};
        background: $color-primary;
        color: white !important;
        border-color: $color-primary;
        box-shadow: $shadow-md;

        &:hover {
          background: $color-primary-hover;
          border-color: $color-primary-hover;
        }

        &::before {
          height: 80%;
        }

        .icon-more {
          color: white;
        }
      }
    }
  }
}

@keyframes pulse {
  0% {
    opacity: 0.8;
  }
  50% {
    opacity: 0.4;
  }
  100% {
    opacity: 0.8;
  }
}

@media (max-width: 768px) {
  .el-scrollbar {
    padding: 0;
    background: transparent;

    .scrollbar-group {
      background: transparent;
      box-shadow: none;
      border-radius: 0;
      border: none;
      padding: 0 0 $spacing-sm;

      h4 {
        background: transparent;
        padding: 4px 0;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-size: 0.75rem;
        color: $color-text-tertiary;
        border-bottom: 1px solid $color-divider;
      }

      .scrollbar-demo-item {
        border: 1px solid $color-border;
        background: $color-bg-card;
        box-shadow: none;
        margin: 10px 0;
        height: 52px;
        border-radius: 10px;
        font-size: 14px;
        color: $color-text-primary;

        &::before {
          display: none;
        }

        &:hover,
        &:active {
          transform: none;
          background: $color-bg-hover;
        }

        &.active-dialog {
          background: $color-primary;
          color: $color-bg-card;
          border-color: $color-primary;
        }
      }
    }
  }
}
</style>
