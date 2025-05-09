import request from '@/utils/request'

//查看减免详情
export function getReductionByIdApi(query) {
    return request({
        url: '/caseManage/approve/selectReductionById',
        method: 'get',
        params: query
    })
}
//减免作废
export function reductionInvalidatedApi(data) {
    return request({
        url: '/caseManage/approve/reduction/reductionInvalidated',
        method: 'post',
        data
    })
}
