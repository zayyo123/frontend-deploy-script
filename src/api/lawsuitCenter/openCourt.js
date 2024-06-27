import request from '@/utils/request'

//开庭费-查询列表
export function getTeamCourtFeesList(query) {
  return request({
    url: '/caseManage/caseManage/getTeamCourtFeesList',
    method: 'get',
    params: query
  })
}

// 开庭费-统计数量以及金额
export function getTeamCourtFeesCount(data) {
  return request({
    url: '/caseManage/caseManage/getTeamCourtFeesCount',
    method: 'post',
    data: data
  })
}