import request from '@/utils/request'

// 获取本地ollama列表
export const getLocalOllamaService = () => {
  return request.get('/ollama/list')
}
