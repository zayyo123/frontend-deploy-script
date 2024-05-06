
import request from '@/utils/request'
//查询时效管理列表
export function agingManageList(query) {
    return request({
        url: '/caseManage/time/selectTimeManage',
        method: 'get',
        params: query
    })
}
// 时效管理 - 案件统计
export function getCaseCount(query) {
    return request({
        url: '/caseManage/time/caseCount',
        method: 'get',
        params: query
    })
}