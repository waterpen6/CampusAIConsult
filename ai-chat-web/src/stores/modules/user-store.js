export const useUserStore = defineStore(
  'userStore',
  () => {
    const userInfo = ref(null)
    const token = ref('')
    const setToken = (value) => {
      token.value = value
    }
    const clearToken = () => {
      token.value = ''
      userInfo.value = null
    }
    const setUserInfo = (value) => {
      userInfo.value = value
    }
    const clearUserInfo = () => {
      userInfo.value = null
    }
    return { userInfo, token, setToken, clearToken, setUserInfo, clearUserInfo }
  },
  {
    persist: true,
  },
)
