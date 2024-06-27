import request from '@/utils/request'

// 网上立案-查询列表
export function getFilingCaseList(query) {
  return request({
    url: '/caseManage/litigation/getFilingCaseList',
    method: 'get',
    params: query
  })
}

// 网上立案-统计案件数量及金额
export function getFilingCaseCount(data) {
  return request({
    url: '/caseManage/litigation/getFilingCaseCount',
    method: 'post',
    data: data
  })
}