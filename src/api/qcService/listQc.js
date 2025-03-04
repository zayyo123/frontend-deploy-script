import request from '@/utils/request'
//质检列表--列表
export function qcListApi(query) {
    return request({
        url: '/qualityLog/list',
        method: 'get',
        params: query
    })
}
