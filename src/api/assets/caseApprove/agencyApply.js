import request from '@/utils/request'

// 获取代还审批列表
export function agencyApplyList(data) {
  return request({
    url: '/delegated/list',
    method: 'post',
    data: data
  })
}

// 审批通过
export function agencyApplyPass(data) {
  return request({
    url: '/delegated/pass',
    method: 'post',
    data: data
  })
}

// 审批不通过
export function agencyApplyNotPass(data) {
  return request({
    url: '/delegated/notPass',
    method: 'post',
    data: data
  })
}

// 查看审核进度
export function selectApproveProceOne(params) {
  return request({
    url: '/delegated/proce',
    method: 'get',
    params: params
  })
}

// 获取案件统计数据
export function getCaseCount(data) {
  return request({
    url: '/delegated/count',
    method: 'post',
    data: data
  })
}