import request from '@/utils/request'

// 发函申请审批-列表
export function getLetterListApi(params) {
    return request({
        url: '/sign/letter/message/list',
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