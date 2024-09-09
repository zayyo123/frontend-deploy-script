import request from '@/utils/request'
//查看案件进度
export function getProceIndex(query) {
    return request({
        url: '/caseManage/approve/proce',
        method: 'get',
        params: query
    })
}