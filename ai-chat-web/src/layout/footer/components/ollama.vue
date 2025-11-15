<script setup>
import { ElementPlus } from '@element-plus/icons-vue'
import { useAiStore } from '@/stores/index.js'
import { getLocalOllamaService } from '@/api/ollama.js'

const { ollama, query } = storeToRefs(useAiStore())
const list = ref([])
const getOllamaList = async () => {
  const res = await getLocalOllamaService()
  list.value = res.data
}
const channelOllama = async (item) => {
  query.value.ollama = item
}
onMounted(async () => {
  await getOllamaList()
})
</script>

<template>
  <div :class="{ isSelect: ollama, 'thinking-container': true }">
    <el-icon>
      <ElementPlus />
    </el-icon>
    <el-dropdown placement="top-start">
      <span class="thinking-text">{{ ollama ? ollama : 'Ollama' }}</span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click="channelOllama(item)" v-for="item in list"
            >{{ item }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<style scoped lang="scss">
.thinking-container {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 12px;
  border: 1px solid $color-border;
  border-radius: 15px;
  cursor: pointer;
  font-size: 14px;
  transition: all $transition-base;

  &:hover {
    border-color: $color-primary-light;
    background: $color-bg-hover;
  }

  .thinking-text {
    padding: 5px;
  }
}

.isSelect {
  color: $color-primary !important;
  border: 1px solid $color-primary !important;
  background-color: $color-primary-light;
  border-radius: 15px;
  padding: 3px 12px;
  font-weight: 700;

  &:hover {
    border-color: $color-primary-hover !important;
    background-color: rgba(16, 185, 129, 0.15);
  }
}
</style>
