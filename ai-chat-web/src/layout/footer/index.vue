<script setup>
import { MentionSender } from 'vue-element-plus-x'
import { useAiStore } from '@/stores/index'
import { Promotion } from '@element-plus/icons-vue'
import DeepThink from '@/layout/footer/components/deep-think.vue'
import AiService from '@/layout/footer/components/ai-service.vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { useBreakpoints } from '@vueuse/core'

const aiStore = useAiStore()
const { userInput, senderLoading } = storeToRefs(aiStore)
const { t } = useI18n()
const breakpoints = useBreakpoints({ tablet: 768 })
const isMobile = breakpoints.smaller('tablet')
</script>

<template>
  <div class="footer-container" :class="{ 'is-mobile': isMobile }">
    <MentionSender
      submitType="enter"
      v-model="userInput"
      variant="updown"
      :auto-size="{ minRows: 2, maxRows: 3 }"
      clearable
      allow-speech
      @submit="aiStore.handleSubmit()"
      :placeholder="t('chat.inputPlaceholder')"
    >
      <template #prefix v-if="!isMobile">
        <div class="prefix-container">
          <DeepThink />
          <AiService />
        </div>
      </template>

      <template #action-list>
        <div class="action-list-container" :class="{ 'compact-action': isMobile }">
          <el-button
            @click="aiStore.handleSubmit()"
            v-loading="senderLoading"
            class="promotion-button"
            color="#111111"
            circle
          >
            <el-icon><Promotion /></el-icon>
          </el-button>
        </div>
      </template>
    </MentionSender>

    <div class="mobile-quick-actions" v-if="isMobile">
      <DeepThink />
      <AiService />
    </div>
  </div>
</template>

<style scoped lang="scss">
.footer-container {
  display: block;
  width: 100%;
  max-width: $ai-content-width;
  margin: 24px auto 0;
  position: relative;
  padding: 0 clamp(32px, 6vw, 120px) 16px;
  background-color: #f4f5f7;

  :deep(.vep-mention-sender),
  :deep(.vep-mention-sender__main),
  :deep(.mention-sender),
  :deep(.mention-sender__main),
  :deep(.vep-mention-sender),
  :deep(.mention-sender),
  :deep(.el-sender) {
    width: 100%;
    max-width: 100% !important;
    margin: 0 !important;
    min-width: 0;
    max-width: none;
    background-color: #ffffff !important;
    border: 1px solid #d9d9d9;
    border-radius: 16px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
    overflow: hidden;
    position: relative;
  }

  :deep(.el-sender)::after {
    border-color: #d9d9d9 !important;
    border-radius: inherit !important;
    background-color: transparent !important;
  }

  :deep(.el-sender:focus-within) {
    background-color: #ffffff !important;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }

  :deep(.el-sender .el-sender-header),
  :deep(.el-sender .el-sender-content),
  :deep(.el-sender .el-sender-footer),
  :deep(.el-sender .el-sender-header-wrap),
  :deep(.el-sender .el-sender-updown-wrap),
  :deep(.el-sender .el-sender-updown-wrap .el-sender-prefix),
  :deep(.el-sender .el-sender-action-list),
  :deep(.el-sender .el-sender-action-list-presets) {
    background-color: #ffffff !important;
  }

  :deep(.el-sender .el-textarea__inner),
  :deep(.el-sender textarea),
  :deep(.el-mention),
  :deep(.el-mention__area),
  :deep(.el-mention__textarea),
  :deep(.el-mention__textarea textarea) {
    background-color: #ffffff !important;
  }
}

.prefix-container {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 16px;
  border-right: 1px solid #e7e7e7;
}

.action-list-container {
  padding-left: 16px;
  border-left: 1px solid #e7e7e7;
}

.promotion-button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 1px solid #111;
  background-color: #111;

  .el-icon {
    color: #ffffff;
    font-size: 18px;
  }
}

.mobile-quick-actions {
  margin-top: 12px;
  display: flex;
  gap: 12px;

  > * {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .footer-container {
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    padding: 0 12px 12px;
    background-color: #f4f5f7;

    :deep(.el-sender),
    :deep(.mention-sender),
    :deep(.vep-mention-sender) {
      width: 100%;
      border-radius: 12px;
      border: 1px solid #d9d9d9;
      background-color: #ffffff !important;
    }
  }

  .action-list-container {
    border-left: none;
    padding-left: 8px;
  }

  .compact-action {
    padding-left: 0;
  }

  .promotion-button {
    width: 44px;
    height: 44px;
  }

  .mobile-quick-actions {
    flex-direction: column;
  }
}
</style>
