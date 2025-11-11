<script setup>
import { computed } from 'vue'
import { useHistoryStore } from '@/stores'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { User } from '@element-plus/icons-vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'

const props = defineProps({
  isMobile: {
    type: Boolean,
    default: false,
  },
  mobileMenuVisible: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggle-menu', 'open-profile'])

const route = useRoute()
const { t } = useI18n()
const { activeTitle } = storeToRefs(useHistoryStore())

const displayTitle = computed(() => {
  if (route.name === 'profile') {
    return t('user.profileTitle')
  }
  if (route.name === 'ai-chat' && route.params.chatId) {
    return activeTitle.value
  }
  if (route.name === 'ai-chat') {
    return t('layout.title')
  }
  return t('layout.title')
})

const helperText = computed(() => {
  if (route.name === 'profile') {
    return t('user.profileSubtitle')
  }
  return t('chat.welcome')
})
</script>
<template>
  <div class="top-container" :class="{ 'is-mobile': props.isMobile }">
    <button
      v-if="props.isMobile"
      type="button"
      class="icon-button"
      :class="{ active: props.mobileMenuVisible }"
      aria-label="Toggle menu"
      @click="emit('toggle-menu')"
    >
      <span></span>
      <span></span>
      <span></span>
    </button>

    <div class="title" :class="{ 'align-left': props.isMobile }">
      <p class="title-text">{{ displayTitle }}</p>
      <p class="subtitle" v-if="props.isMobile">{{ helperText }}</p>
    </div>

    <div class="top-actions">
      <button
        v-if="props.isMobile"
        type="button"
        class="icon-button profile"
        aria-label="Open profile"
        @click="emit('open-profile')"
      >
        <el-icon><User /></el-icon>
      </button>
      <LanguageSwitcher v-else />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.top-container {
  height: $top-height;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid #e5e5e5;
  background-color: #ffffff;

  &.is-mobile {
    height: 64px;
  }

  .icon-button {
    width: 42px;
    height: 42px;
    border: 1px solid #d0d0d0;
    border-radius: 10px;
    background-color: #ffffff;
    display: inline-flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 4px;
    padding: 0;
    cursor: pointer;

    span {
      display: block;
      width: 18px;
      height: 2px;
      background-color: #111;
    }

    &.active {
      border-color: #111;
    }

    &.profile {
      flex-direction: row;
      gap: 0;

      :deep(.el-icon) {
        font-size: 18px;
        color: #111;
      }
    }
  }

  .title {
    text-align: center;

    &.align-left {
      text-align: left;
    }

    .title-text {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: #111;
    }

    .subtitle {
      margin: 4px 0 0;
      font-size: 12px;
      color: #6b6b6b;
    }
  }

  .top-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

@media (min-width: 769px) {
  .top-container {
    justify-content: center;
    position: relative;

    .title {
      padding: 0;
      text-align: center;

      .title-text {
        font-size: 20px;
      }
    }

    .top-actions {
      position: absolute;
      right: 16px;
      top: 50%;
      transform: translateY(-50%);
    }
  }
}
</style>
