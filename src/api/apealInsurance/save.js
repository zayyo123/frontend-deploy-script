import request from '@/utils/request'

//诉讼保全-查询列表
export function getFreezeCaseList(query) {
  return request({
    url: '/caseManage/litigation/getFreezeCaseList',
    method: 'get',
    params: query
  })
}

// 诉讼保全-统计案件数量及金额
export function getFreezeCaseCount(data) {
  return request({
    url: '/caseManage/litigation/getFreezeCaseCount',
    method: 'post',
    data: data
  })
}