import request from '@/utils/request'

//结清还款案件信息查询
export function getRepaymentSelectCaseDataApi(query) {
    return request({
        url: '/caseManage/approve/repayment/selectCaseData',
        method: 'get',
        params: query
    })
}
