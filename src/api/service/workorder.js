import request from '@/utils/request'
//获取工单状态
export function getWoStatuses() {
  return request({
    url: '/caseManage/case/start/getWoStatuses',
    method: 'get'
  })
}

// 查询列表(我的)
export function workorderList(query) {
  return request({
    url: '/caseManage/case/workorder/list',
    method: 'get',
    params: query
  })
}

// 查询列表(我的)
export function myWorkorderList(query) {
  return request({
    url: '/caseManage/case/workorder/myWorkOrderList',
    method: 'get',
    params: query
  })
}

//问题类型
export function getQuestionType() {
  return request({
    url: '/caseManage/case/start/getQuestionTypeStates',
    method: 'get'
  })
}

//工单处理
export function followUpOrder(data) {
  return request({
    url: '/caseManage/case/workorder/followUp',
    method: 'post',
    data: data
  })
}

//删除工单
export function delWorkOrder(id) {
  return request({
    url: '/caseManage/case/workorder/deleted',
    method: 'post',
    data: { id: id }
  })
}

//获取工单详情
export function orderDetails(id) {
  return request({
    url: '/caseManage/case/workorder/details',
    method: 'get',
    params: { id: id }
  })
}

//再次发起工单
export function againWorkOrder(data) {
  return request({
    url: '/caseManage/case/workorder/againWorkOrder',
    method: 'post',
    data: data
  })
}