<script setup>
import { ArrowRight, User, SwitchButton } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { getUserProfile } from '@/api/user';
import { useHistoryStore, useUserStore } from '@/stores/index.js';
import EventEmitter from '@/utils/EventEmitter.js';
import { forceLogoutAndRedirect } from '@/utils/session';

const userStore = useUserStore();
const historyStore = useHistoryStore();
const { userInfo, token } = storeToRefs(userStore);
const { t } = useI18n();
const route = useRoute();

const displayUsername = computed(() => userInfo.value?.username || t('user.displayNamePlaceholder'));
const displayEmail = computed(() => userInfo.value?.email || t('user.emailPlaceholder'));

const handleSessionExpired = () => {
  historyStore.resetStore();
  const redirectPath = route.fullPath || '/ai-chat';
  forceLogoutAndRedirect(redirectPath);
};

const loadProfile = async () => {
  if (!token.value) {
    return;
  }
  try {
    const res = await getUserProfile();
    if (res.code === 1 && res.data) {
      userStore.setUserInfo(res.data);
      return;
    }
    if (res.code === 401) {
      ElMessage.warning(t('chat.sessionExpired'));
      handleSessionExpired();
    }
  } catch (error) {
    if (error && error.response && error.response.status === 401) {
      ElMessage.warning(t('chat.sessionExpired'));
      handleSessionExpired();
    }
  }
};

onMounted(() => {
  if (!userInfo.value && token.value) {
    loadProfile();
  }
});

const openProfile = () => {
  EventEmitter.emit('ROUTE_CHANGE', '/profile');
};

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(t('auth.logoutConfirm'), t('common.info'), {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning',
      customClass: 'custom-message-box',
    });
    userStore.clearToken();
    historyStore.resetStore();
    ElNotification({
      title: t('common.success'),
      message: t('auth.logoutSuccess'),
      type: 'success',
      customClass: 'custom-notification',
    });
    EventEmitter.emit('ROUTE_CHANGE', '/login');
  } catch (error) {
    // user cancelled
  }
};
</script>

<template>
  <div class="fixed-container">
    <el-dropdown class="dropdown-wrapper" trigger="click" placement="top-end" popper-class="user-dropdown">
      <div class="user-container">
        <div class="avatar-wrapper">
          <el-avatar class="user-avatar">
            <el-icon>
              <User />
            </el-icon>
          </el-avatar>
          <div class="online-indicator"></div>
        </div>
        <div class="user-info">
          <span class="username">{{ displayUsername }}</span>
          <span class="separator">·</span>
          <span class="user-email">{{ displayEmail }}</span>
        </div>
        <el-icon class="dropdown-icon">
          <ArrowRight />
        </el-icon>
      </div>

      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item class="dropdown-item" @click="openProfile">
            <el-icon class="item-icon"><User /></el-icon>
            <span>{{ t('user.profile') }}</span>
          </el-dropdown-item>
          <el-dropdown-item divided class="dropdown-item logout" @click="handleLogout">
            <el-icon class="item-icon"><SwitchButton /></el-icon>
            <span>{{ t('auth.logout') }}</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<style lang="scss" scoped>
.fixed-container {
  position: sticky;
  bottom: 0;
  z-index: 10;
  width: 100%;
  padding: $spacing-sm 0 $radius-md;
  box-sizing: border-box;
  border-top: 1px solid $color-border;
  background-color: inherit;
}

.dropdown-wrapper {
  display: block;
  width: 100%;
}

:deep(.dropdown-wrapper .el-tooltip__trigger) {
  display: block;
  width: 100%;
}

.user-container {
  position: relative;
  padding: $radius-md $spacing-sm;
  border-radius: $radius-md;
  background-color: transparent;
  border: none;
  display: flex;
  align-items: center;
  gap: $radius-md;
  cursor: pointer;
  overflow: hidden;
  width: 100%;
  transition: background $transition-base;

  &:hover {
    background: $color-bg-hover;

    .dropdown-icon {
      opacity: 0.8;
    }
  }

  .avatar-wrapper {
    position: relative;
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    width: auto;
  }

  .user-avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: $color-bg-card;
    border: 1px solid $color-border;
    transition: all $transition-base;
    display: flex;
    align-items: center;
    justify-content: center;

    :deep(.el-avatar__content) {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    :deep(.el-icon) {
      font-size: 22px;
      color: $color-text-secondary;
    }
  }

  .dropdown-icon {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0.4;
    font-size: 16px;
    transition: opacity $transition-base;
    color: $color-text-tertiary;
  }
}

.online-indicator {
  position: absolute;
  top: 0;
  right: 0;
  width: 10px;
  height: 10px;
  background: $color-success;
  border-radius: 50%;
  border: 2px solid $color-bg-card;
}

.user-info {
  display: flex;
  flex: 1;
  align-items: center;
  gap: $spacing-xs;
  flex-wrap: nowrap;
  overflow: hidden;
  white-space: nowrap;
}

.username {
  font-size: 0.875rem;
  font-weight: 500;
  color: $color-text-primary;
  display: inline-flex;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.separator {
  color: $color-text-placeholder;
  font-size: 0.75rem;
  flex: 0 0 auto;
}

.user-email {
  font-size: 0.75rem;
  color: $color-text-secondary;
  display: inline-flex;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.user-dropdown) {
  .el-dropdown-menu {
    padding: $spacing-xs;
    border-radius: $radius-md;
    border: 1px solid $color-border;
    background: $color-bg-card;
    box-shadow: $shadow-lg;
    backdrop-filter: none;
  }

  .dropdown-item {
    padding: $spacing-xs $radius-md;
    border-radius: $radius-sm;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    position: relative;
    transition: background $transition-base;
    color: $color-text-secondary;

    &:hover {
      background: $color-bg-hover;
      color: $color-text-primary;
    }

    .item-icon {
      margin-right: 10px;
      font-size: 16px;
    }

    .badge {
      position: absolute;
      right: $radius-md;
      top: 50%;
      transform: translateY(-50%);
      background: $color-danger;
      color: $color-bg-card;
      font-size: 0.6875rem;
      padding: 2px 6px;
      border-radius: 10px;
      min-width: 20px;
      text-align: center;
      line-height: 1;

      &.new {
        background: $color-primary;
      }
    }

    &.logout {
      color: $color-danger;

      &:hover {
        background: rgba($color-danger, 0.08);
      }
    }
  }
}

.custom-message-box {
  border-radius: $radius-lg !important;
  background: $color-bg-card !important;
  border: 1px solid $color-border !important;
  box-shadow: $shadow-lg !important;
}

.custom-notification {
  border-radius: $radius-md !important;
  background: $color-bg-card !important;
  border: 1px solid $color-border !important;
  box-shadow: $shadow-lg !important;
}
</style>
