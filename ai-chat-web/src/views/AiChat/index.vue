<script setup>
import { computed } from 'vue'
import { BubbleList } from 'vue-element-plus-x'
import { useAiStore, useUserStore } from '@/stores'
import CreateDialog from './components/create-dialog.vue'
import { DocumentCopy } from '@element-plus/icons-vue'
import { formatTime } from '@/utils/formatTime.js'
import { marked } from 'marked'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useBreakpoints } from '@vueuse/core'

const { t } = useI18n()
const aiStore = useAiStore()
const userStore = useUserStore()
const route = useRoute()
const { messageList, bubbleListRef } = storeToRefs(aiStore)
const { userInfo } = storeToRefs(userStore)
const breakpoints = useBreakpoints({ tablet: 768 })
const isMobile = breakpoints.smaller('tablet')

const displayUserName = computed(() => userInfo.value?.username || t('setting.userChatName'))

const handleCopy = async (content) => {
  try {
    await navigator.clipboard.writeText(content)
    ElMessage.success(t('chat.copySuccess'))
  } catch (error) {
    ElMessage.error(t('chat.copyFailed'))
  }
}
</script>

<template>
  <div class="component-container" :class="{ 'is-mobile': isMobile }">
    <div class="mobile-session-info" v-if="isMobile">
      <div class="session-block">
        <span class="label">{{ t('history.today') }}</span>
        <span class="value">{{ t('chat.welcome') }}</span>
      </div>
      <div class="session-block">
        <span class="label">{{ t('history.lastWeek') }}</span>
        <span class="value">{{ t('history.total', { count: messageList.length }) }}</span>
      </div>
    </div>
    <template v-if="!route.params.chatId">
      <CreateDialog />
    </template>
    <template v-else>
      <template v-if="messageList.length !== 0">
        <BubbleList ref="bubbleListRef" :list="messageList" max-height="75vh">
          <template #avatar="{ item }">
            <div class="avatar-wrapper">
              <el-image
                round
                style="width: 50px; height: 50px; border-radius: 50px"
                :src="item.avatar"
                fit="contain"
              />
            </div>
          </template>
          <template #content="{ item }">
            <div class="content-wrapper">
              <div v-if="item.content" class="content-text" v-html="marked(item.content)"></div>
              <div v-if="item.attachments && item.attachments.length" class="content-attachments">
                <div
                  v-for="file in item.attachments"
                  :key="file.url || file.name"
                  class="attachment-item"
                >
                  <img
                    v-if="file.type && file.type.startsWith('image/')"
                    :src="file.url"
                    :alt="file.name"
                  />
                  <div v-else class="attachment-placeholder">
                    <span class="attachment-name">{{ file.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template #header="{ item }">
            <div class="header-wrapper">
              <div class="header-name">
                {{ item.role === 'assistant' ? t('setting.aiChatName') : displayUserName }}
              </div>
            </div>
          </template>

          <template #footer="{ item }">
            <div class="footer-wrapper">
              <div class="footer-container">
                <el-button
                  @click="handleCopy(item.content)"
                  color="#626aef"
                  :icon="DocumentCopy"
                  size="small"
                  circle
                />
              </div>
              <div class="footer-time">
                {{ formatTime() }}
              </div>
            </div>
          </template>
        </BubbleList>
      </template>

      <div v-else class="welcome-message">
        {{ t('setting.welcomeMessage') }}
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.component-container {
  max-height: calc(100vh - $top-height - $footer-height) !important;
  padding: 0 12px;
  width: $ai-content-width;
  margin: 0 auto;

  .welcome-message {
    text-align: center;
    padding: 40px 24px;
    color: #666;
    font-size: 16px;
    line-height: 1.8;
  }

  .btn-list {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  .content-wrapper {
    padding: 12px;
    background: linear-gradient(145deg, #f8f9fa 0%, #e9ecef 100%);
    border-radius: 12px;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: -2px;
      left: -2px;
      right: -2px;
      bottom: -2px;
      background: linear-gradient(45deg, #4facfe 0%, #00f2fe 100%);
      z-index: -1;
      border-radius: inherit;
    }

    .content-text {
      font-size: 14px;
      color: #2c3e50;
      line-height: 1.7;
      position: relative;
    }
  }
  .footer-wrapper {
    display: flex;
    align-items: center;
    gap: 10px;
    .footer-time {
      font-size: 12px;
      margin-top: 3px;
    }
  }
  .footer-container {
    :deep(.el-button + .el-button) {
      margin-left: 8px;
    }
  }
}
:deep(.el-bubble-content) {
  padding: 0 !important;
}

.mobile-session-info {
  display: none;
}

@media (max-width: 768px) {
  .component-container {
    width: 100%;
    padding: 0 16px 24px;

    &.is-mobile {
      max-height: none;
      min-height: calc(100vh - 180px);
    }
  }

  .content-wrapper {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 10px;

    &::before {
      display: none;
    }

    .content-text {
      font-size: 15px;
      color: #222222;
    }
  }

  .avatar-wrapper :deep(img) {
    width: 40px !important;
    height: 40px !important;
  }

  .mobile-session-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px 0 18px;

    .session-block {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #e5e5e5;

      &:last-child {
        border-bottom: none;
      }

      .label {
        font-size: 12px;
        letter-spacing: 0.1em;
        color: #6a6a6a;
      }

      .value {
        font-size: 12px;
        color: #1a1a1a;
      }
    }
  }
}
</style>
