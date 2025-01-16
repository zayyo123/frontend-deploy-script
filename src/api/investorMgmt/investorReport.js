import request from '@/utils/request'

//查询批次回收率数据
export function selectBatchRecoveryApi(data) {
    return request({
        url: '/caseManage/investmentReport/selectBatchRecovery',
        method: 'post',
        data: data
    })
}

//查询项目经营表数据
export function selectProjectManagementApi(data) {
    return request({
        url: '/caseManage/investmentReport/selectProjectManagement',
        method: 'post',
        data: data
    })
}
//查询投资人收益表数据
export function selectInvestorReturnsApi(data) {
    return request({
        url: '/caseManage/investmentReport/selectInvestorReturns',
        method: 'post',
        data: data
    })
}
//查询处置回款额数据
export function selectDisposalRecoveredApi(data) {
    return request({
        url: '/caseManage/investmentReport/selectDisposalOfRecoveredFunds',
        method: 'post',
        data: data
    })
}
//查询各处置方式回款数据
export function selectVariousDisposalApi(data) {
    return request({
        url: '/caseManage/investmentReport/selectVariousDisposalMethods',
        method: 'post',
        data: data
    })
}
//查询AMC相关费用数据
export function selectAmcRelatedExpensesApi(data) {
    return request({
        url: '/caseManage/investmentReport/selectAmcRelatedExpenses',
        method: 'post',
        data: data
    })
}
//查询处置费用数据
export function selectDisposalCostsApi(data) {
    return request({
        url: '/caseManage/investmentReport/selectDisposalCosts',
        method: 'post',
        data: data
    })
}
//更新批次回收率情况
export function updateBatchRecoveryRateApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateTheBatchRecoveryRate',
        method: 'post',
        data: data
    })
}
//查询还款阶段枚举
export function selectRepaymentStageEnumsApi(params) {
    return request({
        url: '/caseManage/investmentReport/selectRepaymentStageEnums',
        method: 'get',
        params: params
    })
}
//更新投资人收益表
export function updateInvestorReturnsApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateInvestorReturns',
        method: 'post',
        data: data
    })
}
//更新处置回款额过渡期数据
export function updateDisposalRecoveredApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateDisposalOfRecoveredFunds',
        method: 'post',
        data: data
    })
}
//更新处置回款额过渡期数据
export function updateDisposalRecoveredApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateDisposalOfRecoveredFunds',
        method: 'post',
        data: data
    })
}
//更新项目经营表数据
export function updateProjectManagementApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateProjectManagement',
        method: 'post',
        data: data
    })
}
//更新处置方式回收数据
export function updateVariousDisposalMethodsApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateVariousDisposalMethods',
        method: 'post',
        data: data
    })
}
//更新AMC相关费用表
export function updateAmcRelatedExpensesApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateAmcRelatedExpenses',
        method: 'post',
        data: data
    })
}
//更新处置费用表
export function updateDisposalCostsApi(data) {
    return request({
        url: '/caseManage/investmentReport/updateDisposalCosts',
        method: 'post',
        data: data
    })
}
//手动执行定时任务
export function updateInvestmentReportApi(params) {
    return request({
        url: '/caseManage/investmentReport/updateInvestmentReportRecord',
        method: 'get',
        params: params
    })
}