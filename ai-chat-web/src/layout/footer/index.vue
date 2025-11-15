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
            :color="$colorPrimary"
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
  margin: $spacing-md auto 0;
  position: relative;
  padding: 0 10vw $spacing-sm;
  background-color: $color-bg-base;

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
    background-color: $color-bg-card !important;
    border: 1px solid $color-border;
    border-radius: $radius-lg;
    box-shadow: $shadow-md;
    overflow: hidden;
    position: relative;
    transition: all $transition-base;
  }

  :deep(.el-sender)::after {
    border-color: $color-border !important;
    border-radius: inherit !important;
    background-color: transparent !important;
  }

  :deep(.el-sender:focus-within) {
    background-color: $color-bg-card !important;
    border-color: $color-primary-light;
    box-shadow: $shadow-focus, $shadow-lg;
  }

  :deep(.el-sender .el-sender-header),
  :deep(.el-sender .el-sender-content),
  :deep(.el-sender .el-sender-footer),
  :deep(.el-sender .el-sender-header-wrap),
  :deep(.el-sender .el-sender-updown-wrap),
  :deep(.el-sender .el-sender-updown-wrap .el-sender-prefix),
  :deep(.el-sender .el-sender-action-list),
  :deep(.el-sender .el-sender-action-list-presets) {
    background-color: $color-bg-card !important;
  }

  :deep(.el-sender .el-textarea__inner),
  :deep(.el-sender textarea),
  :deep(.el-mention),
  :deep(.el-mention__area),
  :deep(.el-mention__textarea),
  :deep(.el-mention__textarea textarea) {
    background-color: $color-bg-card !important;
    color: $color-text-primary;
  }
}

.prefix-container {
  display: flex;
  align-items: center;
  gap: $radius-md;
  padding-right: $spacing-sm;
}

.action-list-container {
  padding-left: $spacing-sm;
}

.promotion-button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  background-color: $color-primary;
  transition: all $transition-base;

  &:hover {
    background-color: $color-primary-hover;
    transform: scale(1.05);
    box-shadow: $shadow-md;
  }

  &:active {
    transform: scale(0.95);
  }

  .el-icon {
    color: $color-bg-card;
    font-size: 18px;
  }
}

.mobile-quick-actions {
  margin-top: $radius-md;
  display: flex;
  gap: $radius-md;

  > * {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .footer-container {
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    padding: 0 $radius-md $radius-md;
    background-color: $color-bg-base;

    :deep(.el-sender),
    :deep(.mention-sender),
    :deep(.vep-mention-sender) {
      width: 100%;
      border-radius: $radius-md;
      border: 1px solid $color-border;
      background-color: $color-bg-card !important;
    }
  }

  .action-list-container {
    border-left: none;
    padding-left: $spacing-xs;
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
