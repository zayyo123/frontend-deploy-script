import request from '@/utils/request'

// 统一认证（验证ticket）
export function authentication(data) {
    return request({
        url: '/auth/authentication',
        method: 'post',
        data,
    })
}
// 验证手机验证码是否过期
export function verificationCode(data) {
    return request({
        url: '/auth/verificationCode',
        method: 'post',
        data,
    })
}
