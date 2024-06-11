import request from '@/utils/request'

//新增决策
export function addStrategyApi(data) {
    return request({
        url: '/caseManage/decision/add',
        method: 'post',
        data: data
    })
}

//设置决策分案 保存接口 
export function saveStrategyApi(data) {
    return request({
        url: '/caseManage/decision/decisionSetting',
        method: 'post',
        data: data
    })
}

//关系预览接口
export function perviewStrategyApi(query) {
    return request({
        url: '/caseManage/decision/selectWithPreview',
        method: 'get',
        params: query
    })
}

//查询 决策映射列表 列表
export function getStrategyApi(query) {
    return request({
        url: '/caseManage/decision/selectList',
        method: 'get',
        params: query
    })
}

//修改决策
export function updateStrategyApi(data) {
    return request({
        url: '/caseManage/decision/edit',
        method: 'post',
        data: data
    })
}
//获取映射详情
export function getStrategyDetailApi(query) {
    return request({
        url: '/caseManage/decision/selectWithDetail',
        method: 'get',
        params: query
    })
}
//(设置分案决策)查询决策选项
export function getStrategyOptionApi(query) {
    return request({
        url: '/caseManage/decision/selectWithOption',
        method: 'get',
        params: query
    })
}

//查询前端json
export function getMappingRelationJSON(query) {
    return request({
        url: '/caseManage/decision/selectWithMapDetail',
        method: 'get',
        params: query
    })
}

//查询前端json
export function selectExeRecord(query) {
    return request({
        url: '/caseManage/decision/exeRecord/selectList',
        method: 'get',
        params: query
    })
}

//决策预分案
export function previewStrategyApi(data) {
    return request({
        url: '/caseManage/decision/node/manualExecution',
        method: 'post',
        params: data
    })
}


