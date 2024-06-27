import request from '@/utils/request'

//保全费-查询列表
export function getPreservationFeeList(query) {
  return request({
    url: '/caseManage/caseManage/getPreservationFeeList',
    method: 'get',
    params: query
  })
}

// 保全费-统计数量以及金额
export function getPreservationFeeCount(data) {
  return request({
    url: '/caseManage/caseManage/getPreservationFeeCount',
    method: 'post',
    data: data
  })
}