import request from '@/utils/request'

//执行回款-查询列表
export function getRefundRecordList(query) {
  return request({
    url: '/caseManage/caseManage/getRefundRecordList',
    method: 'get',
    params: query
  })
}

// 执行回款-统计数量以及金额
export function getRefundRecordCount(data) {
  return request({
    url: '/caseManage/caseManage/getRefundRecordCount',
    method: 'post',
    data: data
  })
}