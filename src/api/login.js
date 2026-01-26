import request from '@/utils/request'

// 登录方法
export function login(data) {
  return request({
    url: '/auth/login',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  })
}

// 注册方法
export function register(data) {
  return request({
    url: '/auth/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  })
}

// 刷新方法
export function refreshToken() {
  return request({
    url: '/auth/refresh',
    method: 'post'
  })
}

// 获取用户详细信息
export function getInfo() {
  return request({
    url: '/system/user/getInfo',
    method: 'get'
  })
}

// 退出方法
export function logout(data) {
  return request({
    url: '/auth/logout',
    method: 'post',
    data: data
  }
  )
}

// 获取验证码
export function getCodeImg() {
  return request({
    url: '/code',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  })
}

//404验证权限
export function getMenuPower(query) {
  return request({
    url: '/system/user/getPath',
    method: 'get',
    params:query
  })
}

//发送短信验证码登录
export function sendSmsCode(data) {
  return request({
    url: '/auth/sendSmsCode',
    method: 'post',
    data:data
  })
}

//发送短信验证码
export function smsLogin(data) {
  return request({
    url: '/auth/smsLogin',
    method: 'post',
    data:data
  })
}

// 获取是否加密
export function getIsCryptoApi() {
  return request({
    url: '/auth/isCrypto',
    method: 'get',
  })
}
