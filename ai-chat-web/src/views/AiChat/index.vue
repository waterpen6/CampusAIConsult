<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { BubbleList } from 'vue-element-plus-x'
import { useAiStore, useUserStore } from '@/stores'
import CreateDialog from './components/create-dialog.vue'
import { DocumentCopy, ArrowDown } from '@element-plus/icons-vue'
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
const { messageList, bubbleListRef, isStreaming } = storeToRefs(aiStore)
const { userInfo } = storeToRefs(userStore)
const breakpoints = useBreakpoints({ tablet: 768 })
const isMobile = breakpoints.smaller('tablet')
const chatScrollbarRef = ref(null)
const showScrollToBottom = ref(false)
const shouldStickBottom = ref(true)
const showTopBlur = ref(false)

const displayUserName = computed(() => userInfo.value?.username || t('setting.userChatName'))

const handleCopy = async (content) => {
  try {
    await navigator.clipboard.writeText(content)
    ElMessage.success(t('chat.copySuccess'))
  } catch (error) {
    ElMessage.error(t('chat.copyFailed'))
  }
}

const syncToBottom = async () => {
  await nextTick()
  const scrollbar = chatScrollbarRef.value
  if (scrollbar && scrollbar.wrapRef) {
    scrollbar.setScrollTop(scrollbar.wrapRef.scrollHeight)
    showScrollToBottom.value = false
    shouldStickBottom.value = true
  }
}

const handleScroll = () => {
  const scrollbar = chatScrollbarRef.value
  if (!scrollbar || !scrollbar.wrapRef) return
  const { scrollTop, clientHeight, scrollHeight } = scrollbar.wrapRef
  const distance = scrollHeight - (scrollTop + clientHeight)
  showScrollToBottom.value = distance > 80
  shouldStickBottom.value = !showScrollToBottom.value
  showTopBlur.value = scrollTop > 30
}

watch(
  () => messageList.value.length,
  () => {
    if (shouldStickBottom.value || isStreaming.value) {
      syncToBottom()
    }
  },
)

watch(isStreaming, (val) => {
  if (!val && shouldStickBottom.value) {
    syncToBottom()
  }
})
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
    <div class="chat-panel">
      <CreateDialog v-if="!route.params.chatId" />
      <template v-else>
        <div v-if="messageList.length !== 0" class="chat-scroll-area">
          <el-scrollbar
            :class="['chat-scrollbar', { 'is-bottom': !showScrollToBottom, 'show-top-blur': showTopBlur }]"
            view-class="chat-scrollbar__view"
            ref="chatScrollbarRef"
            @scroll="handleScroll"
          >
            <BubbleList ref="bubbleListRef" :list="messageList">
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
              <div
                class="content-wrapper"
                :class="{
                  'is-user': item.role === 'user',
                  'is-assistant': item.role !== 'user',
                }"
              >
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
                    :color="$colorPrimary"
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
          </el-scrollbar>
          <div
            class="scroll-bottom-entry"
            v-show="showScrollToBottom || isStreaming"
            :class="{ 'is-streaming': isStreaming }"
            @click="syncToBottom"
          >
            <span class="glow-ring"></span>
            <el-icon><ArrowDown /></el-icon>
          </div>
        </div>
        <div v-else class="welcome-message">
          {{ t('setting.welcomeMessage') }}
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped lang="scss">
.component-container {
  --chat-avatar-gap: 8px;
  --chat-user-avatar-gap: 6px;
  --chat-ai-bubble-max-width: min(780px, 85%);
  --chat-user-bubble-max-width: 520px;
  min-height: 100%;
  height: 100%;
  padding: $spacing-md clamp(32px, 6vw, 120px) $spacing-sm;
  width: 100%;
  max-width: $ai-content-width;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  gap: $radius-md;

  .chat-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    --el-bubble-list-max-height: none;
    padding-bottom: $spacing-sm;
    position: relative;
  }

  .chat-scroll-area {
    flex: 1;
    min-height: 0;
    display: flex;
    width: 100%;
  }

  .chat-scrollbar {
    flex: 1;
    height: 100%;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 56px;
      pointer-events: none;
      z-index: 2;
      background: linear-gradient(to bottom, $color-bg-base, rgba($color-bg-base, 0));
      opacity: 0;
      transition: opacity $transition-base;
    }

    &.show-top-blur::before {
      opacity: 1;
    }

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 56px;
      pointer-events: none;
      z-index: 2;
      background: linear-gradient(to top, $color-bg-base, rgba($color-bg-base, 0));
      opacity: 1;
      transition: opacity $transition-base;
    }

    &.is-bottom::after {
      opacity: 0;
    }
  }

  .chat-scrollbar :deep(.el-scrollbar__wrap) {
    height: 100%;
    max-height: 100%;
    overflow-x: hidden;
    scrollbar-width: none;
  }

  .chat-scrollbar :deep(.el-scrollbar__wrap::-webkit-scrollbar) {
    width: 0;
    height: 0;
  }

  .chat-scrollbar :deep(.el-scrollbar__bar) {
    display: none;
  }

  .chat-scrollbar__view {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: $spacing-md clamp(28px, 5vw, 96px) $spacing-sm;
    box-sizing: border-box;
    gap: $spacing-sm;
    margin: 0 auto;
    width: 100%;
  }

  .chat-scrollbar__view :deep(.el-bubble-list) {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: $spacing-sm;
    margin: 0 auto;
  }
  .scroll-bottom-entry {
    position: absolute;
    left: 50%;
    bottom: 64px;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 1px solid $color-border;
    background: $color-bg-card;
    color: $color-primary;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: $shadow-lg;
    z-index: 5;
    transition: all $transition-base;
    transform: translate(-50%, 0);

    &:hover {
      transform: translate(-50%, -4px);
      box-shadow: $shadow-lg, $shadow-focus;
      background: $color-bg-hover;
    }

    &:active {
      transform: translate(-50%, -2px);
    }

    .el-icon {
      font-size: 18px;
    }

    .glow-ring {
      position: absolute;
      inset: -6px;
      border-radius: 50%;
      border: 2px solid rgba($color-primary, 0.3);
      opacity: 0;
    }

    &.is-streaming .glow-ring {
      opacity: 1;
      border-color: rgba($color-primary, 0.7);
      animation: spin-glow 1.4s linear infinite;
    }
  }

  .welcome-message {
    text-align: center;
    padding: 40px $spacing-md;
    color: $color-text-secondary;
    font-size: 16px;
    line-height: 1.8;
  }

  .btn-list {
    display: flex;
    flex-wrap: wrap;
    gap: $radius-md;
  }
  .content-wrapper {
    padding: $spacing-sm;
    background: transparent;
    border-radius: $radius-lg;
    border: none;
    box-shadow: none;
    width: fit-content;
    max-width: var(--chat-ai-bubble-max-width, min(780px, 85%));

    .content-text {
      font-size: 14px;
      color: $color-text-primary;
      line-height: 1.7;
      position: relative;
      word-break: break-word;
    }

    &.is-user {
      max-width: var(--chat-user-bubble-max-width, 520px);
      margin-left: auto;
    }
  }
  .footer-wrapper {
    display: flex;
    align-items: center;
    gap: 10px;
    .footer-time {
      font-size: 12px;
      margin-top: 3px;
      color: $color-text-tertiary;
    }
  }
  .footer-container {
    :deep(.el-button + .el-button) {
      margin-left: $spacing-xs;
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
    --chat-avatar-gap: 6px;
    --chat-user-avatar-gap: 4px;
    --chat-ai-bubble-max-width: 100%;
    --chat-user-bubble-max-width: 100%;
    width: 100%;
    padding: 0 $spacing-sm $spacing-md;
    height: auto;
    min-height: auto;

    &.is-mobile {
      max-height: none;
      min-height: 100%;
    }
  }

  .content-wrapper {
    background: transparent;
    border: none;
    border-radius: 10px;

    &::before {
      display: none;
    }

    .content-text {
      font-size: 15px;
      color: $color-text-primary;
    }
  }

  .avatar-wrapper :deep(img) {
    width: 40px !important;
    height: 40px !important;
  }

  .chat-scrollbar__view {
    padding: $spacing-sm $radius-md $radius-md;
  }

  .content-wrapper {
    width: 100%;
    max-width: 100%;
  }

  .mobile-session-info {
    display: flex;
    flex-direction: column;
    gap: $spacing-xs;
    padding: $radius-md 0 18px;

    .session-block {
      display: flex;
      justify-content: space-between;
      padding: $spacing-xs 0;
      border-bottom: 1px solid $color-divider;

      &:last-child {
        border-bottom: none;
      }

      .label {
        font-size: 12px;
        letter-spacing: 0.1em;
        color: $color-text-secondary;
      }

      .value {
        font-size: 12px;
        color: $color-text-primary;
      }
    }
  }

  .scroll-bottom-entry {
    left: 50%;
    bottom: 40px;
    width: 40px;
    height: 40px;
  }
}

@keyframes spin-glow {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
