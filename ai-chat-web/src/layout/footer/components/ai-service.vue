<script setup>
import { ElementPlus } from '@element-plus/icons-vue';
import { useAiStore } from '@/stores/index.js';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';

const aiStore = useAiStore();
const { query } = storeToRefs(aiStore);
const { t } = useI18n();

const toggleService = () => {
  const next = !query.value.aiService;
  query.value.aiService = next;
  query.value.resetServiceMemory = next;
};
</script>

<template>
  <div :class="{ isSelect: query.aiService, 'thinking-container': true }" @click="toggleService">
    <el-icon><ElementPlus /></el-icon>
    <span class="thinking-text">{{ t('chat.aiService') }}</span>
  </div>
</template>

<style scoped lang="scss">
.thinking-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid $color-border;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  transition: all $transition-base;

  &:hover {
    border-color: $color-primary-light;
    background: $color-bg-hover;
  }
}

.isSelect {
  color: $color-bg-card;
  border-color: $color-primary;
  background-color: $color-primary;

  &:hover {
    background-color: $color-primary-hover;
    border-color: $color-primary-hover;
  }
}
</style>
