<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import { getUserProfile, updateUserProfile } from '@/api/user';
import { useHistoryStore, useUserStore } from '@/stores';
import { useRoute } from 'vue-router';
import { forceLogoutAndRedirect } from '@/utils/session';
import { ElMessage } from 'element-plus';

const { t } = useI18n();
const userStore = useUserStore();
const historyStore = useHistoryStore();
const route = useRoute();

const profile = reactive({
  username: '',
  email: '',
  phone: '',
  createdTime: '',
  lastLogin: '',
  isActive: true,
});

const loading = ref(false);
const submitting = ref(false);

const formatTimestamp = (value) => {
  if (!value) {
    return t('user.noRecord');
  }
  const parsed = dayjs(value);
  if (!parsed.isValid()) {
    return t('user.noRecord');
  }
  return parsed.format('YYYY-MM-DD HH:mm');
};

const readableCreatedTime = computed(() => formatTimestamp(profile.createdTime));
const readableLastLogin = computed(() => formatTimestamp(profile.lastLogin));

const handleSessionExpired = () => {
  historyStore.resetStore();
  const redirectPath = route.fullPath || '/ai-chat';
  forceLogoutAndRedirect(redirectPath);
};

const loadProfile = async () => {
  if (loading.value) {
    return;
  }
  loading.value = true;
  try {
    const res = await getUserProfile();
    if (res.code === 1 && res.data) {
      const data = res.data;
      profile.username = data.username || '';
      profile.email = data.email || '';
      profile.phone = data.phone || '';
      profile.createdTime = data.createdTime || '';
      profile.lastLogin = data.lastLogin || '';
      profile.isActive = data.isActive !== false;
      userStore.setUserInfo(data);
      return;
    }
    if (res.code === 401) {
      ElMessage.warning(t('chat.sessionExpired'));
      handleSessionExpired();
      return;
    }
    ElMessage.error(res.msg || t('user.profileLoadFailed'));
  } catch (error) {
    if (error && error.response && error.response.status === 401) {
      ElMessage.warning(t('chat.sessionExpired'));
      handleSessionExpired();
      return;
    }
    ElMessage.error(t('user.profileLoadFailed'));
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadProfile();
});

const handleSubmit = async () => {
  if (submitting.value) {
    return;
  }
  submitting.value = true;
  try {
    const payload = {
      email: profile.email ? profile.email.trim() : '',
      phone: profile.phone ? profile.phone.trim() : '',
    };
    const res = await updateUserProfile(payload);
    if (res.code === 1) {
      ElMessage.success(t('user.updateSuccess'));
      await loadProfile();
      return;
    }
    if (res.code === 401) {
      ElMessage.warning(t('chat.sessionExpired'));
      handleSessionExpired();
      return;
    }
    ElMessage.error(res.msg || t('user.updateFailed'));
  } catch (error) {
    if (error && error.response && error.response.status === 401) {
      ElMessage.warning(t('chat.sessionExpired'));
      handleSessionExpired();
      return;
    }
    ElMessage.error(t('user.updateFailed'));
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="profile-page">
    <div class="profile-header">
      <h2>{{ t('user.profileTitle') }}</h2>
      <p>{{ t('user.profileSubtitle') }}</p>
    </div>

    <el-skeleton v-if="loading" :rows="6" animated class="profile-skeleton" />
    <div v-else class="profile-content">
      <div class="profile-board">
        <section class="profile-section">
          <h3>{{ t('user.basicSection') }}</h3>
          <div class="info-row">
            <span class="label">{{ t('auth.username') }}</span>
            <span class="value">{{ profile.username || t('user.displayNamePlaceholder') }}</span>
          </div>
          <div class="info-row">
            <span class="label">{{ t('user.registeredAt') }}</span>
            <span class="value">{{ readableCreatedTime }}</span>
          </div>
          <div class="info-row">
            <span class="label">{{ t('user.lastLogin') }}</span>
            <span class="value">{{ readableLastLogin }}</span>
          </div>
          <div class="info-row status">
            <span class="label">{{ t('user.status') }}</span>
            <span class="status-pill" :class="profile.isActive ? 'active' : 'inactive'">
              {{ profile.isActive ? t('user.active') : t('user.inactive') }}
            </span>
          </div>
        </section>

        <section class="profile-section contact-section">
          <h3>{{ t('user.contactSection') }}</h3>
          <div class="contact-form-wrapper">
            <el-form label-position="left" label-width="80px" class="profile-form">
              <el-form-item :label="t('auth.email')">
                <el-input v-model="profile.email" maxlength="100" :placeholder="t('user.emailPlaceholder')" />
              </el-form-item>
              <el-form-item :label="t('auth.phone')">
                <el-input v-model="profile.phone" maxlength="20" :placeholder="t('user.phonePlaceholder')" />
              </el-form-item>
            </el-form>
            <el-button class="save-button" type="primary" :loading="submitting" @click="handleSubmit">
              {{ t('user.saveChanges') }}
            </el-button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.profile-page {
  padding: $spacing-lg;
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
  background: $color-bg-card;
  min-height: 100%;
}

.profile-header {
  display: flex;
  flex-direction: column;
  gap: $spacing-xs;
  padding-bottom: $spacing-sm;
  border-bottom: 1px solid $color-border;

  h2 {
    font-size: 22px;
    color: $color-text-primary;
    margin: 0;
  }

  p {
    margin: 0;
    color: $color-text-secondary;
    font-size: 14px;
  }
}

.profile-skeleton {
  border-radius: $radius-lg;
  border: 1px solid $color-border;
  padding: $spacing-lg;
  background: $color-bg-card;
}

.profile-content {
  display: flex;
}

.profile-board {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  border: 1px solid $color-border;
  border-radius: $radius-lg;
  background: $color-bg-card;
}

.profile-section {
  padding: $spacing-lg;
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
  border-right: 1px solid $color-border;

  &:last-child {
    border-right: none;
  }

  h3 {
    margin: 0;
    font-size: 16px;
    letter-spacing: 0.08em;
    color: $color-text-primary;
  }
}

.contact-section {
  align-items: center;
  text-align: center;
}

.contact-form-wrapper {
  width: 100%;
  max-width: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-md;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-sm 0;
  border-bottom: 1px solid $color-divider;

  &:last-of-type {
    border-bottom: none;
  }

  .label {
    color: $color-text-secondary;
    font-size: 14px;
  }

  .value {
    color: $color-text-primary;
    font-size: 14px;
  }
}

.status {
  border-bottom: none;
}

.status-pill {
  padding: 2px 12px;
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.status-pill.active {
  background: $color-primary;
  color: $color-bg-card;
}

.status-pill.inactive {
  background: $color-bg-hover;
  color: $color-text-secondary;
}

.profile-form {
  width: 100%;

  :deep(.el-form-item) {
    width: 100%;
    margin-bottom: 18px;
    display: flex;
    align-items: center;
    gap: $spacing-sm;
  }

  :deep(.el-form-item__label) {
    flex: 0 0 auto;
    width: auto;
    text-align: right;
    color: $color-text-secondary;
    padding: 0 $spacing-sm 0 0;
  }

  :deep(.el-form-item__content) {
    flex: 1;
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    width: 100%;
    border-radius: $radius-md;
    border: 1px solid $color-border;
    background-color: transparent;
    box-shadow: none;
    transition: all $transition-base;

    &:hover {
      border-color: $color-primary-light;
    }

    &.is-focus {
      border-color: $color-primary;
      box-shadow: $shadow-focus;
    }
  }
}

.contact-section .save-button {
  align-self: center;
  border-radius: 999px;
  border: none;
  background-color: $color-primary;
  padding: 0 32px;
  transition: all $transition-base;

  &:hover {
    background-color: $color-primary-hover;
    transform: translateY(-2px);
    box-shadow: $shadow-md;
  }

  &:active {
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .profile-page {
    padding: $spacing-md;
  }

  .profile-board {
    border-radius: 0;
    border-left: none;
    border-right: none;
    grid-template-columns: 1fr;
  }

  .profile-section {
    border-right: none;
    border-bottom: 1px solid $color-border;

    &:last-child {
      border-bottom: none;
    }
  }

  .contact-form-wrapper {
    max-width: none;
    width: 100%;
  }

  .contact-section .save-button {
    width: 100%;
  }
}
</style>
