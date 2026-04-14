import request from '@/utils/request'

// 获取专属还款账户列表
export function getAccountListApi(params) {
  return request({
    url: '/caseManage/caseExAcct/list',
    method: 'get',
    params
  })
}

// // 添加专属还款账户
// export function addExclusiveRepayAccount(data) {
//   return request({
//     url: '/caseManage/financial/exclusiveRepayAccount/insert',
//     method: 'post',
//     data: data
//   })
// }

// 更新专属还款账户
export function updateExclusiveAccountApi(data) {
  return request({
    url: '/caseManage/caseExAcct/update',
    method: 'post',
    data
  })
}

// 删除专属还款账户 (批量删除)
export function delAccountApi(data) {
  return request({
    url: '/caseManage/caseExAcct/removeBatch',
    method: 'post',
    data
  })
}

// 获取修改记录 (分页查询)
export function getModifyRecordApi(params) {
  return request({
    url: '/caseManage/caseExAcct/log/list',
    method: 'get',
    params
  })
}
