import request from '@/utils/request'
// 查询签章日志信息列表
export function selectList(query) {
    return request({
        url: '/sign/signLog/sign_log/selectList',
        method: 'get',
        params: query
    })
}

// 获取模板类型数据
export function getSignType(query) {
    return request({
        url: '/sign/signLog/sign_log/getSignType',
        method: 'get',
        params: query
    })
}