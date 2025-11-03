import request from '@/utils/request'

// resetPassword
export const resetPassword = () => {
  return request({
    url: 'user/resetPassword',
    method: 'post',
  })
}
export const sendCode = () => {
  return request({
    url: 'user/resetPassword',
    method: 'post',
  })
}
export const userLoginService = (data) => {
  return request({
    url: 'user/login',
    method: 'post',
    data,
  })
}
export const userRegisterService = (data) => {
  return request({
    url: 'user/register',
    method: 'post',
    data,
  })
}

export const getUserProfile = () => {
  return request({
    url: 'user/profile',
    method: 'get',
  })
}

export const updateUserProfile = (data) => {
  return request({
    url: 'user/profile',
    method: 'put',
    data,
  })
}
