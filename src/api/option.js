
import request from '@/utils/request'

// 跟进方式 - 下拉
export function followOptionApi(query) {
    return request({
        url: '/caseManage/time/selectContactInformation',
        method: 'get',
        params: query
    })
}
