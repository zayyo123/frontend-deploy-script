import request from '@/utils/request'

//获取列表
export function contractList(query) {
    return request({
        url: '/caseManage/asset/contract/list',
        method: 'get',
        params: query
    })
}

//删除
export function contractDel(data) {
    return request({
        url: '/caseManage/asset/contract/deleted',
        method: 'post',
        data: data
    })
}