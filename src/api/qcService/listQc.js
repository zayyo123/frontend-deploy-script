import request from '@/utils/request'
//质检列表--列表
export function qcListApi(query) {
    return request({
        url: '/quality/qualityLog/list',
        method: 'get',
        params: query
    })
}
