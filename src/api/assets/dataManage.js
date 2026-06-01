import request from '@/utils/request'

// 档案管理列表
export function archiveManageList(query) {
    return request({
        url: '/caseManage/archive/manage/list',
        method: 'get',
        params: query
    })
}

// 档案管理导入/更新
export function archiveManageImport(data) {
    return request({
        url: '/caseManage/archive/manage/import',
        method: 'post',
        data
    })
}

//查询获取案件信息以及案件资料路径信息
export function dataManageList(query) {
    return request({
        url: '/caseManage/management/retrieval/filePath',
        method: 'get',
        params: query
    })
}

//根据案件id查询案件资料信息
export function getInformation(query) {
    return request({
        url: '/caseManage/management/retrieval/information',
        method: 'get',
        params: query
    })
}

//上传文件传回案件id
export function getRetrievalCaseId(query) {
    return request({
        url: '/caseManage/management/retrieval/caseId',
        method: 'get',
        params: query
    })
}

//修复资料/上传资料提交数据
export function repairUploadedData(data) {
    return request({
        url: '/caseManage/management/retrieval/repairUploadedData',
        method: 'post',
        data: data
    })
}

//检测文件
export function checkDownloadFile(query) {
    return request({
        url: '/caseManage/management/retrieval/checkDownloadFile',
        method: 'get',
        params: query
    })
}

//检测文件
export function uploadFileList(data) {
    return request({
        url: '/caseManage/management/retrieval/uploadFileList',
        method: 'post',
        data: data,
        timeout: 300000
    })
}

