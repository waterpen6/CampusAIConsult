<script setup>
import { useHistoryStore } from '@/stores/index.js';
import { useI18n } from 'vue-i18n';

const historyStore = useHistoryStore();
const { t } = useI18n();

defineProps({
  size: {
    type: [String, Number],
    default: 16,
  },
  opacity: {
    type: Number,
    default: 0.6,
  },
  conversationId: {
    type: String,
    required: true,
  },
  currentTitle: {
    type: String,
    default: '',
  },
});

const handleMenuClick = async (command, conversationId) => {
  if (command === 'rename') {
    await showEditDialog(conversationId);
  }
  if (command === 'delete') {
    await historyStore.deleteChat(conversationId);
  }
};

const showEditDialog = async (conversationId) => {
  const { value } = await ElMessageBox.prompt(t('history.renamePrompt'), t('history.renameTitle'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    inputPattern: /\S+/,
    inputErrorMessage: t('history.renameRequired'),
    inputValue: historyStore.historyChat.find((item) => item.conversationId === conversationId)
      ?.messageTitle || '',
  });
  await historyStore.updateChatTitle(conversationId, value);
  ElMessage.success(t('history.renameSuccess', { title: value }));
};
</script>

<template>
  <el-dropdown
    class="dropdown-menu"
    trigger="click"
    @click.stop
    @command="(command) => handleMenuClick(command, conversationId)"
  >
    <span class="el-dropdown-link">
      <i class="icon-more"></i>
    </span>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="rename">{{ t('history.rename') }}</el-dropdown-item>
        <el-dropdown-item command="delete" divided>{{ t('history.delete') }}</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<style scoped>
.dropdown-menu {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);

  .el-dropdown-link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 4px;
    cursor: pointer;

    &:hover {
      background: rgba(0, 0, 0, 0.05);
    }
  }

  .icon-more {
    display: inline-block;
    width: 16px;
    height: 16px;
    background: #ffffff;
    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='6' r='2'/%3E%3Ccircle cx='12' cy='12' r='2'/%3E%3Ccircle cx='12' cy='18' r='2'/%3E%3C/svg%3E");
    mask-repeat: no-repeat;
    mask-position: center;
    opacity: 0.9;
  }
}
</style>
