
import request from '@/utils/request'
// 时效详情 - 搜索
export function agingDetailList(query) {
    return request({
        url: '/caseManage/time/selectTimeDetail',
        method: 'get',
        params: query
    })
}

// 根据案件id及搜索条件查看详情
export function agingDetailById(query) {
    return request({
        url: '/caseManage/case/manage/selectTimeManage',
        method: 'get',
        params: query
    })
}