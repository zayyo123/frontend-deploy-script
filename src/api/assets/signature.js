import request from '@/utils/request'

//获取签章
export function getByOwner(id) {
    return request({
        url: '/caseManage/asset/signature/getByOwner',
        method: 'get',
        params: {ownerId: id}
    })
}

//签章删除
export function delSignature(id) {
    return request({
        url: '/caseManage/asset/signature/deleted',
        method: 'post',
        data: {id: id}
    })
}