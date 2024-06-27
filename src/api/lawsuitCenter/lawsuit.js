import request from '@/utils/request'

//诉讼费-查询列表
export function getTeamCostsList(query) {
  return request({
    url: '/caseManage/caseManage/getTeamCostsList',
    method: 'get',
    params: query
  })
}

// 诉讼费-统计数量以及金额
export function getTeamCostsCount(data) {
  return request({
    url: '/caseManage/caseManage/getTeamCostsCount',
    method: 'post',
    data: data
  })
}