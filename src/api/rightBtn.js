import request from '@/utils/request'

// 获取显影列配置
export function getHideConfig(params) {
    return request({
        url: '/caseManage/column/hide/config',
        method: 'get',
        params
    })
}

//保存显影列配置
export function saveHideConfig(data) {
    return request({
        url: '/caseManage/column/hide/config',
        method: 'post',
        data
    })
}