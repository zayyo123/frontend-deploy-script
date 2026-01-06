import request from '@/utils/request'

// 批量生产-获取任务列表（分页）
export function getTaskList(query) {
    return request({
        url: '/sign/document/manage/list',
        method: 'get',
        params: query
    })
}

// 批量生产-获取任务批次号选项
export function getBatchOptions(query) {
    return request({
        url: '/sign/document/manage/getBatchNumberOptions',
        method: 'get',
        params: query
    })
}

// 批量生产-获取模板名称选项
export function getTemplateOptions(query) {
    return request({
        url: '/sign/document/batch/task/getTemplateOptions',
        method: 'get',
        params: query
    })
}

// 批量生产-获取模板类型选项
export function getTemplateTypeOptions(query) {
    return request({
        url: '/sign/document/batch/task/getTemplateTypeOptions',
        method: 'get',
        params: query
    })
}

// 批量生产-创建任务
export function createTask(data) {
    return request({
        url: '/sign/document/manage/batchInitialDocument',
        method: 'post',
        data: data
    })
}

// 批量生产-下载任务
export function downloadTask(query) {
    return request({
        url: '/sign/document/batch/task/download',
        method: 'get',
        params: query,
        responseType: 'blob'
    })
}

// 批量生产-查看任务详情
export function getTaskDetails(query) {
    return request({
        url: '/sign/document/batch/task/getDetails',
        method: 'get',
        params: query
    })
}

// 批量生产-保存签章位置
export function saveSealPosition(data) {
    return request({
        url: '/sign/document/batch/task/saveSealPosition',
        method: 'post',
        data: data
    })
}

// 批量生产-获取文档签章位置
export function getDocumentSeals(query) {
    return request({
        url: '/sign/document/batch/task/getDocumentSeals',
        method: 'get',
        params: query
    })
}

// 批量生产-查询文书资产(分页)
export function selectWithDocumentAssets(query) {
    return request({
        url: '/sign/document/manage/selectWithDocumentAssets',
        method: 'get',
        params: query
    })
}

// 批量生产-获取签章选项
export function getSignOptions(query) {
    return request({
        url: '/sign/law/sign/selectWithOption',
        method: 'get',
        params: query
    })
}

