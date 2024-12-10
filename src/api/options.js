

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
//查询话术模板名称
export function getInvestorConfigApi(query) {
    return request({
        url: '/caseManage/investmentReport/selectInvestorConfig',
        method: 'get',
        params: query
    })
}