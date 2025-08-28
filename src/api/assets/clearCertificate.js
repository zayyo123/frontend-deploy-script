import request from '@/utils/request'

//查询结清证明列表
export function getClearCertificateListApi(query) {
    return request({
        url: '/caseManage/settlement/selectList',
        method: 'get',
        params: query
    })
}

//上传结清证明文件
export function uploadClearCertificateApi(data) {
    return request({
        url: '/caseManage/settlement/uploadSettlementFile',
        method: 'post',
        data
    })
}
//更新结清备注
export function updateClearCertificateRemarkApi(data) {
    return request({
        url: '/caseManage/settlement/updateRemark',
        method: 'post',
        data
    })
}