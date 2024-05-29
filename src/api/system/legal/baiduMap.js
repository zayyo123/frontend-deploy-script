import request from '@/utils/request'

//获取websocket地址
export function getWebSocketAddress() {
    return request({
        url: '/caseManage/setup/cache/getWebSocketAddress',
        method: 'get',
    })
}
//更新websocket地址
export function updateWebSocketAddress(data) {
    return request({
        url: '/caseManage/setup/legal/saveWebSocketAddress',
        method: 'post',
        data
    })
}
//获取百度地图密钥
export function getBaiduMapKey() {
    return request({
        url: '/mobile/setup/cache/getBaiduMapKey',
        method: 'get',
    })
}
//更新百度地图密钥
export function updateBaiduMapKey(data) {
    return request({
        url: '/caseManage/setup/legal/saveBaiduMapKey',
        method: 'post',
        params: data
    })
}
