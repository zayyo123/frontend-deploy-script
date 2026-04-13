import request from '@/utils/request'


export function getExclusiveRepayAccountList(query) {
  return request({
    url: '/caseManage/financial/exclusiveRepayAccount/list',
    method: 'get',
    params: query
  })
}


export function addExclusiveRepayAccount(data) {
  return request({
    url: '/caseManage/financial/exclusiveRepayAccount/insert',
    method: 'post',
    data: data
  })
}


export function updateExclusiveRepayAccount(data) {
  return request({
    url: '/caseManage/financial/exclusiveRepayAccount/update',
    method: 'post',
    data: data
  })
}


export function delExclusiveRepayAccount(query) {
  return request({
    url: '/caseManage/financial/exclusiveRepayAccount/delete',
    method: 'post',
    params: query
  })
}
