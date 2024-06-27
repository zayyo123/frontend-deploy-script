import request from '@/utils/request'

//诉讼执行-查询列表
export function getExecuteCaseList(query) {
  return request({
    url: '/caseManage/litigation/getExecuteCaseList',
    method: 'get',
    params: query
  })
}

// 诉讼执行-统计案件数量及金额
export function getExecuteCaseCount(data) {
  return request({
    url: '/caseManage/litigation/getExecuteCaseCount',
    method: 'post',
    data: data
  })
}