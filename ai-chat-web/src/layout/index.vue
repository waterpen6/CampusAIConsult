<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBreakpoints } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import side from './side/index.vue'
import top from './top/index.vue'
import InputContent from './footer/index.vue'
import { useAiStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const { chatId } = storeToRefs(useAiStore())
const mobileMenuVisible = ref(false)
const breakpoints = useBreakpoints({ tablet: 768 })
const isMobile = breakpoints.smaller('tablet')

const toggleMobileMenu = () => {
  if (!isMobile.value) {
    return
  }
  mobileMenuVisible.value = !mobileMenuVisible.value
}

const closeMobileMenu = () => {
  mobileMenuVisible.value = false
}

const openProfile = () => {
  router.push('/profile')
}

watch(isMobile, (value) => {
  if (!value) {
    mobileMenuVisible.value = false
  }
})

watch(
  () => route.fullPath,
  () => {
    mobileMenuVisible.value = false
  },
)
</script>

<template>
  <div class="common-layout" :class="{ 'is-mobile': isMobile }">
    <div
      v-if="isMobile && mobileMenuVisible"
      class="mobile-overlay"
      @click="closeMobileMenu"
    ></div>
    <transition name="mobile-side">
      <div v-if="isMobile && mobileMenuVisible" class="mobile-side-panel">
        <side />
      </div>
    </transition>
    <el-container class="layout-shell">
      <el-aside class="desktop-sidebar" v-if="!isMobile">
        <side />
      </el-aside>
      <el-container class="content-shell">
        <el-header>
          <top
            :is-mobile="isMobile"
            :mobile-menu-visible="mobileMenuVisible"
            @toggle-menu="toggleMobileMenu"
            @open-profile="openProfile"
          />
        </el-header>
        <el-main>
          <router-view v-slot="{ Component }">
            <keep-alive>
              <component :is="Component" />
            </keep-alive>
          </router-view>
        </el-main>
        <el-footer v-if="route.params.chatId">
          <input-content v-show="chatId" />
        </el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<style lang="scss" scoped>
.common-layout {
  background-color: #f4f5f7;

  &.is-mobile {
    background-color: #fdfdfd;
    min-height: 100vh;
  }

  .layout-shell {
    min-height: 100vh;
    height: 100vh;
    overflow: hidden;
  }

  .el-container {
    .desktop-sidebar {
      width: $sidebar-width;
      background-color: #ffffff;
      border-right: 1px solid #ebebeb;
      display: flex;
      flex-direction: column;
      height: 100vh;
      max-height: 100vh;
      overflow: hidden;
    }

    > .el-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;

      :deep(.el-main) {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 0 0 16px;
      }
    }
  }
}

:deep(.el-header) {
  padding: 0;
}

:deep(.el-footer) {
  padding: 8px 0 24px;
  height: auto;
  min-height: auto;
  background-color: #f4f5f7;
}

@media (max-width: 768px) {
  .common-layout {
    .layout-shell {
      flex-direction: column;
    }

    .content-shell {
      min-height: 100vh;
      background-color: #ffffff;
    }
  }

  .mobile-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.2);
    z-index: 8;
  }

  .mobile-side-panel {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: min(320px, 80%);
    background-color: #fefefe;
    border-right: 1px solid #d7d7d7;
    z-index: 9;
    overflow-y: auto;
    padding: 16px 12px 24px;
  }

  .mobile-side-enter-active,
  .mobile-side-leave-active {
    transition: transform 0.2s ease;
  }

  .mobile-side-enter-from,
  .mobile-side-leave-to {
    transform: translateX(-100%);
  }

  :deep(.el-main) {
    padding: 0 0 80px;
  }

  :deep(.el-footer) {
    padding: 0 16px 20px;
    background-color: #ffffff;
    border-top: 1px solid #e6e6e6;
  }
}
</style>
