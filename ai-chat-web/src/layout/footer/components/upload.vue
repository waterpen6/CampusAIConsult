<script setup>
import { Paperclip } from '@element-plus/icons-vue';
import setting from '@/setting.js';
import { useAiStore } from '@/stores';
import { compressImage } from '@/utils/compressImage.js';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';

const { selectedFiles } = storeToRefs(useAiStore());
const { t } = useI18n();

const handleExceed = (files, fileList) => {
  ElMessage.warning(
    t('chat.fileSelectionLimit', {
      limit: setting.maxUploadFileCount,
      current: files.length,
      total: files.length + fileList.length,
    }),
  );
};

const handleChange = async (file, fileList) => {
  selectedFiles.value = await Promise.all(fileList.map((item) => compressImage(item.raw)));
};

const customRequest = () => {};
</script>

<template>
  <el-upload
    class="upload-demo"
    multiple
    action="#"
    :limit="setting.maxUploadFileCount"
    :on-exceed="handleExceed"
    :on-change="handleChange"
    :http-request="customRequest"
  >
    <el-button round plain :color="$colorPrimary">
      <el-icon><Paperclip /></el-icon>
    </el-button>
  </el-upload>
</template>

<style scoped lang="scss">
.upload-demo {
  text-align: center;
  display: flex;
  align-items: center;
}
:deep(.el-upload-list) {
  display: none;
}
</style>
