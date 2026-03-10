import request from '@/utils/request'

//获取代还审批
export function selectDelegated(query) {
  return request({
    url: '/caseManage/delegated/list',
    method: 'post',
    data: query
  })
}

// 代还审批通过
export function approveDelegatedPass(data) {
  return request({
    url: '/caseManage/delegated/pass',
    method: 'post',
    data: data
  })
}

// 代还审批不通过
export function approveDelegatedNotPass(data) {
  return request({
    url: '/caseManage/delegated/notPass',
    method: 'post',
    data: data
  })
}

// 获取案件统计数据
export function getCaseCount(data) {
  return request({
    url: '/caseManage/delegated/count',
    method: 'post',
    data: data
  })
}

// 获取批次号
export function getBatchNums() {
  return request({
    url: '/caseManage/delegated/allBatchNum',
    method: 'get',
  })
}