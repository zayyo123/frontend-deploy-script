import request from '@/utils/request'

// 查询角色列表
export function repaysetList(query) {
  return request({
    url: '/caseManage/setup/repayment/list',
    method: 'get',
    params:query
  })
}

//更新状态 
export function editState(data) {
  return request({
    url: '/caseManage/setup/repayment/editState',
    method: 'post',
    data: data
  })
}

//获取必填字段下拉
export function getRequired() {
  return request({
    url: '/caseManage/setup/repayment/getRequired',
    method: 'get'
  })
}

//添加
export function addRepayment(data) {
    return request({
        url: '/caseManage/setup/repayment/add',
        method: 'post',
        data: data
    })
}

//编辑 
export function editRepayment(data) {
    return request({
        url: '/caseManage/setup/repayment/edit',
        method: 'post',
        data: data
    })
}