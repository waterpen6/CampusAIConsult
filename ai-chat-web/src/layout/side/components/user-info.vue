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
    <el-dropdown
      class="dropdown-wrapper"
      trigger="click"
      placement="top-start"
      popper-class="user-dropdown"
    >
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
  padding: 0 0 12px;
  box-sizing: border-box;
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
  padding: 1rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.05),
    0 2px 4px -1px rgba(0, 0, 0, 0.02),
    inset 0 0 0 1px rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  overflow: hidden;
  width: 100%;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover {
    transform: translateY(-3px);
    background: rgba(255, 255, 255, 0.95);
    box-shadow:
      0 10px 15px -3px rgba(0, 0, 0, 0.08),
      0 4px 6px -2px rgba(0, 0, 0, 0.05),
      inset 0 0 0 1px rgba(255, 255, 255, 0.9);

    &::after {
      opacity: 1;
    }

    .user-avatar {
      transform: scale(1.1);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.25);
    }

    .dropdown-icon {
      opacity: 1;
      transform: translateY(-50%) rotate(90deg);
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
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(59, 130, 246, 0.2));
    border: 2px solid rgba(255, 255, 255, 0.8);
    transition: transform 0.3s ease;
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
      color: #3b82f6;
    }
  }

  .dropdown-icon {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0.4;
    font-size: 16px;
    transition: all 0.3s ease;
    color: #3b82f6;
  }
}

.online-indicator {
  position: absolute;
  top: 0;
  right: 0;
  width: 10px;
  height: 10px;
  background: #22c55e;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.05);
}

.user-info {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: nowrap;
  overflow: hidden;
  white-space: nowrap;
}

.username {
  font:
    500 0.875rem/1.3 'Inter',
    sans-serif;
  color: #1e293b;
  display: inline-flex;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.separator {
  color: #cbd5f5;
  font-size: 0.75rem;
  flex: 0 0 auto;
}

.user-email {
  font-size: 0.75rem;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dropdown-icon {
  margin-left: auto;
  opacity: 0.7;
  transition: all 0.3s ease;
  color: #64748b;
  font-size: 14px;
}

:deep(.user-dropdown) {
  .el-dropdown-menu {
    padding: 8px;
    border-radius: 12px;
    box-shadow:
      0 10px 15px -3px rgba(0, 0, 0, 0.1),
      0 4px 6px -2px rgba(0, 0, 0, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.9);
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(12px);
  }

  .dropdown-item {
    padding: 8px 12px;
    border-radius: 8px;
    margin-bottom: 4px;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    position: relative;

    &:hover {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .item-icon {
      margin-right: 10px;
      font-size: 16px;
    }

    .badge {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: #f43f5e;
      color: white;
      font-size: 0.6875rem;
      padding: 2px 6px;
      border-radius: 10px;
      min-width: 20px;
      text-align: center;
      line-height: 1;

      &.new {
        background: #3b82f6;
      }
    }

    &.logout {
      color: #f43f5e;

      &:hover {
        background: rgba(244, 63, 94, 0.1);
      }
    }
  }
}

.custom-message-box {
  border-radius: 16px !important;
  backdrop-filter: blur(12px) !important;
  background: rgba(255, 255, 255, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.9) !important;
}

.custom-notification {
  border-radius: 12px !important;
  backdrop-filter: blur(12px) !important;
  background: rgba(255, 255, 255, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.9) !important;
}
</style>
