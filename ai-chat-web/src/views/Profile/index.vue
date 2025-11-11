<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import { getUserProfile, updateUserProfile } from '@/api/user';
import { useUserStore } from '@/stores';

const { t } = useI18n();
const userStore = useUserStore();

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
    } else {
      ElMessage.error(res.msg || t('user.profileLoadFailed'));
    }
  } catch (error) {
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
    } else {
      ElMessage.error(res.msg || t('user.updateFailed'));
    }
  } catch (error) {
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
          <el-form label-width="120px" class="profile-form">
            <el-form-item :label="t('auth.email')">
              <el-input v-model="profile.email" maxlength="100" :placeholder="t('user.emailPlaceholder')" />
            </el-form-item>
            <el-form-item :label="t('auth.phone')">
              <el-input v-model="profile.phone" maxlength="20" :placeholder="t('user.phonePlaceholder')" />
            </el-form-item>
          </el-form>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ t('user.saveChanges') }}
          </el-button>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.profile-page {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: #ffffff;
  min-height: 100%;
}

.profile-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 8px;
  border-bottom: 1px solid #d8dce3;

  h2 {
    font-size: 22px;
    color: #1f2937;
    margin: 0;
  }

  p {
    margin: 0;
    color: #6b7280;
    font-size: 14px;
  }
}

.profile-skeleton {
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 24px;
  background: #ffffff;
}

.profile-content {
  display: flex;
}

.profile-board {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  border: 1px solid #dcdcdc;
  border-radius: 18px;
  background: #ffffff;
}

.profile-section {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  border-right: 1px solid #dcdcdc;

  &:last-child {
    border-right: none;
  }

  h3 {
    margin: 0;
    font-size: 16px;
    letter-spacing: 0.08em;
    color: #111111;
  }
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;

  &:last-of-type {
    border-bottom: none;
  }

  .label {
    color: #6b7280;
    font-size: 14px;
  }

  .value {
    color: #1f2937;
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
  background: #111111;
  color: #ffffff;
}

.status-pill.inactive {
  background: #f5f5f5;
  color: #6b7280;
}

.profile-form {
  max-width: 320px;

  :deep(.el-form-item) {
    margin-bottom: 16px;
  }

  :deep(.el-form-item__label) {
    color: #555555;
  }

  :deep(.el-input__wrapper) {
    border-radius: 8px;
    border: 1px solid #111111;
    background-color: transparent;
    box-shadow: none;
  }
}

.el-button {
  align-self: flex-start;
  border-radius: 0;
  border: 1px solid #111111;
  background-color: #111111;
}

@media (max-width: 768px) {
  .profile-page {
    padding: 16px;
  }

  .profile-board {
    border-radius: 0;
    border-left: none;
    border-right: none;
    grid-template-columns: 1fr;
  }

  .profile-section {
    border-right: none;
    border-bottom: 1px solid #dcdcdc;

    &:last-child {
      border-bottom: none;
    }
  }

  .profile-form {
    width: 100%;
  }

  .el-button {
    width: 100%;
  }
}
</style>
