import request from '@/utils/request'

//快速分案-搜索结果
export function getFastAllocationQuery(query) {
    return request({
        url: '/caseManage/case/manage/getFastAllocationQuery',
        method: 'get',
        params: query
    })
}

//快速分案
export function fastAllocation(data) {
    return request({
        url: '/caseManage/case/manage/fastAllocation',
        method: 'post',
        data: data
    })
}