

import request from '@/utils/request'
//查询任务名称
export function getTaskNameOption(query) {
    return request({
        url: '/caseManage/aiVoiceTask/getTaskNameOption',
        method: 'get',
        params: query
    })
}
//查询话术模板名称
export function getTemplateOption(query) {
    return request({
        url: '/caseManage/aiVoiceTask/getTemplateOption',
        method: 'get',
        params: query
    })
}
//查询投资人信息
export function getInvestorConfigApi(query) {
    return request({
        url: '/caseManage/investmentReport/selectInvestorConfig',
        method: 'get',
        params: query
    })
}
//查询批次号和资产包信息
export function getManageAndBatchApi(query) {
    return request({
        url: '/caseManage/investmentReport/selectManageAndBatch',
        method: 'get',
        params: query
    })
}
//传递投资人ID获取资产包信息
export function getBatchByInvestIdsApi(query) {
    return request({
        url: '/caseManage/investmentReport/selectBatchByInvestIds',
        method: 'get',
        params: query
    })
}
//查询还款阶段枚举
export function getRepaymentStageEnumsApi(query) {
    return request({
        url: '/caseManage/investmentReport/selectRepaymentStageEnums',
        method: 'get',
        params: query
    })
}
//查询兑付顺序的数据字典
export function getDictRedemptionOrderApi(query) {
    return request({
        url: '/caseManage/asset/manage/getDictRedemptionOrder',
        method: 'get',
        params: query
    })
}
//质检状态列表
export function getQualityStatusApi(query) {
    return request({
        url: '/caseManage/call/record/getQualityStatusList',
        method: 'get',
        params: query
    })
}
//坐席模型名称下拉
export function getAgentOptionApi(data) {
    return request({
        url: '/quality/model/agentOption',
        method: 'post',
        data: data
    })
}
//客户模型名称下拉
export function getCustomerOptionApi(data) {
    return request({
        url: '/quality/model/customerOption',
        method: 'post',
        data: data
    })
}
//录音导入批次列表
export function getInfoBatchBumOptionApi(query) {
    return request({
        url: '/caseManage/call/record/selectInfoByBatchBum',
        method: 'get',
        params: query
    })
}
//批次号列表
export function selectBatchNumOptionApi(query) {
    return request({
        url: '/caseManage/caseManage/selectBatchNum',
        method: 'get',
        params: query
    })
}
// 查询减免原因
export const getReductionReasonApi = () => {
    return request({
        url: '/caseManage/case/loan/selectReductionReason',
        method: 'get'
    })
}
// 已关联的团队名称列表
export const getRelevanceTeamNameApi = () => {
    return request({
        url: '/caseManage/financial/bill/selectTeamName',
        method: 'get'
    })
}
// 已关联的查询委案批次号
export const getRelevanceBatchNumApi = () => {
    return request({
        url: '/caseManage/financial/bill/selectEntrustingCaseBatchNum',
        method: 'get'
    })
}
// 函件模板类型下拉
export const getClassifyLabelApi = () => {
    return request({
        url: '/sign/letter/message/selectClassifyLabel',
        method: 'get'
    })
}