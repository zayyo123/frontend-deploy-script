import request from '@/utils/request'

// 发函申请审批-列表
export function getLetterListApi(params) {
    return request({
        url: '/sign/letter/message/list',
        method: 'get',
        params
    })
}
// 发函申请审批-函件量
export function getLetterQuantityListApi(params) {
    return request({
        url: '/sign/letter/item/list',
        method: 'get',
        params
    })
}
// 发函申请审批-审批弹窗
export function getAuitListApi(data) {
    return request({
        url: '/sign/letter/item/letter/list',
        method: 'post',
        data
    })
}
// 发函申请审批-审批弹窗
export function getAuitApi(data) {
    return request({
        url: '/caseManage/approve/letter/pass',
        method: 'post',
        data
    })
}
// 查询所有流程状态
export function selectAllPoceStatusApi() {
    return request({
        url: '/sign/letter/item/selectAllPoceStatus',
        method: 'get',
    })
}
// 查询所有机构
export function selectAllTeamApi() {
    return request({
        url: '/caseManage/approve/selectAllTeam',
        method: 'get',
    })
}
// 查询所有模板类型
export function selectAllClassifyLabelApi() {
    return request({
        url: '/sign/letter/item/selectAllClassifyLabel',
        method: 'get',
    })
}