import request from '@/utils/request'

// 文书用印审批-获取列表（分页）
export function getDocumentSealList(query) {
    return request({
        url: '/caseManage/approve/document/list',
        method: 'get',
        params: query
    })
}

// 文书用印审批-通过审批
export function documentSealPass(data) {
    return request({
        url: '/caseManage/approve/document/documentApprove/pass',
        method: 'post',
        data: data
    })
}

// 文书用印审批-不通过审批
export function documentSealNotPass(data) {
    return request({
        url: '/caseManage/approve/document/documentApprove/notPass',
        method: 'post',
        data: data
    })
}

// 文书用印审批-获取签章类型下拉选项
export function getSealTypeOptions() {
    return request({
        url: '/sign/caseManage/approve/documentSeal/getSealTypeOptions',
        method: 'get'
    })
}

// 文书用印审批-获取案件来源下拉选项
export function getCaseSourceOptions() {
    return request({
        url: '/sign/caseManage/approve/documentSeal/getCaseSourceOptions',
        method: 'get'
    })
}

// 文书用印审批-获取详情（用于审批进程展示）
export function getDocumentSealDetails(query) {
    return request({
        url: '/sign/caseManage/approve/documentSeal/getDetails',
        method: 'get',
        params: query
    })
}

// 文书用印审批-查询文书资产
export function selectWithDocumentAssets(query) {
    return request({
        url: '/caseManage/approve/document/selectWithDocumentAssets',
        method: 'get',
        params: query
    })
}

// 文书用印审批-更新签章位置
export function updateWithCoordinate(data) {
    return request({
        url: '/caseManage/approve/document/updateWithCoordinate',
        method: 'post',
        data: data
    })
}


