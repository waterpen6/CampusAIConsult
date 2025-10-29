<script setup>
import { ElementPlus } from '@element-plus/icons-vue';
import { useAiStore } from '@/stores/index.js';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';

const { query } = storeToRefs(useAiStore());
const { t } = useI18n();
</script>

<template>
  <div :class="{ isSelect: query.aiService, 'thinking-container': true }" @click="query.aiService = !query.aiService">
    <el-icon><ElementPlus /></el-icon>
    <span class="thinking-text">{{ t('chat.aiService') }}</span>
  </div>
</template>

<style scoped lang="scss">
.thinking-container {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 12px;
  border: 1px solid silver;
  border-radius: 15px;
  cursor: pointer;
  font-size: 14px;

  .thinking-text {
    padding: 5px;
  }
}

.isSelect {
  color: #626aef;
  border: 1px solid #626aef;
  background-color: rgba(98, 106, 239, 0.1);
  border-radius: 15px;
  padding: 3px 12px;
  font-weight: 700;
}
</style>
