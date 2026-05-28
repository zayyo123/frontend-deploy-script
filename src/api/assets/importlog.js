import request from '@/utils/request'

//获取树
export function getImportState() {
    return request({
        url: '/caseManage/asset/importLog/getImportStart',
        method: 'get'
    })
}

//导入案件列表
export function imCaseList(query) {
    return request({
        url: '/caseManage/asset/importLog/caseList',
        method: 'get',
        params: query
    })
}

//导入联系人列表
export function imContactList(query) {
    return request({
        url: '/caseManage/asset/importLog/contactList',
        method: 'get',
        params: query
    })
}

//导入催记列表
export function imUrgeList(query) {
    return request({
        url: '/caseManage/asset/importLog/urgeList',
        method: 'get',
        params: query
    })
}

//导入还款计划
export function imPlanList(query) {
    return request({
        url: '/caseManage/asset/importLog/planList',
        method: 'get',
        params: query
    })
}

//导入批量操作
export function imBatchList(query) {
    return request({
        url: '/caseManage/asset/importLog/batchList',
        method: 'get',
        params: query
    })
}

// 导入档案列表
export function imArchiveList(query) {
    return request({
        url: '/caseManage/asset/importLog/archiveList',
        method: 'get',
        params: query
    })
}

// 导入资料
export function imDataList(query) {
    return request({
        url: '/caseManage/management/retrieval/selectRetrievalFileLog',
        method: 'get',
        params: query
    })
}
// 导入资料
export function getAllState(query) {
    return request({
        url: '/caseManage/management/retrieval/getAllState',
        method: 'get',
        params: query
    })
}
// 导入录音
export function selectCallFileLog(query) {
    return request({
        url: '/caseManage/asset/importLog/selectCallFileLog',
        method: 'get',
        params: query
    })
}
// 根据条件查询结清证明列表
export function selectSettleFileLog(query) {
    return request({
        url: '/caseManage/asset/importLog/selectSettleFileLog',
        method: 'get',
        params: query
    })
}

// 导入日志-导入机构目标记录查询
export function getImportList(query) {
    return request({
        url: '/caseManage/asset/importLog/selectTargetFileLog',
        method: 'get',
        params: query
    })
}

// 导入专属账号
export function getExclusiveImportLogApi(params) {
    return request({
        url: '/caseManage/caseExAcct/importLogList',
        method: 'get',
        params
    })
}
