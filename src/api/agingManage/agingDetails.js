
import request from '@/utils/request'
// 时效详情 - 搜索
export function agingDetailList(query) {
    return request({
        url: '/caseManage/time/selectTimeDetail',
        method: 'get',
        params: query
    })
}