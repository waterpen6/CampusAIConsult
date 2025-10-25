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
/* 深度思考容器样式 */
.thinking-container {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 12px;
  border: 1px solid silver;
  border-radius: 15px;
  cursor: pointer;
  font-size: 14px;
  /* 深度思考文字样式 */
  .thinking-text {
    padding: 5px;
  }
}

/* 修复样式优先级 */
.isSelect {
  color: #626aef !important; // 确保颜色生效
  border: 1px solid #626aef !important; // 确保边框颜色生效
  background-color: rgba(98, 106, 239, 0.1); // 添加背景色增强视觉效果
  border-radius: 15px;
  padding: 3px 12px;
  font-weight: 700;
}
</style>
