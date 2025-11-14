import axios from 'axios'
import { useUserStore } from '@/stores/modules/user-store.js'
import router from '@/router'
import { ElMessage } from 'element-plus'

const service = axios.create({
  baseURL: '/api',
  timeout: 100000,
  withCredentials: true,
})

service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    const token = userStore.token
    if (token) {
      config.headers.Authorization = token + ''
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

service.interceptors.response.use(
  (response) => {
    return response.data
  },
  async (error) => {
    let msg
    const userStore = useUserStore()
    const status = error && error.response ? error.response.status : null
    const messageText = typeof error.message === 'string' ? error.message.toLowerCase() : ''
    const requestPath = error && error.config && error.config.url ? error.config.url : ''
    const isHistoryProxyError =
      messageText.indexOf('http proxy error') !== -1 &&
      requestPath.indexOf('/ai/chat/history') !== -1
    const hasStatus = typeof status === 'number'
    const hasToken = !!userStore.token

    if (status === 401 || isHistoryProxyError || (!hasStatus && hasToken)) {
      userStore.clearToken()
      router.push('/login')
    }

    switch (status) {
      case 401:
        msg = 'token����'
        break
      case 403:
        msg = '��Ȩ����'
        break
      case 404:
        msg = '�����ַ����'
        break
      case 500:
        msg = '��������������'
        break
      default:
        msg = '�����쳣'
    }
    if (isHistoryProxyError || (!hasStatus && hasToken)) {
      return Promise.reject(error || 'error')
    }
    ElMessage.error(msg)
    return Promise.reject(error || 'error')
  },
)

export default service

