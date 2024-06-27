import request from '@/utils/request'

//立案开庭-查询列表
export function getLawInfoList(query) {
  return request({
    url: '/caseManage/litigation/getLawInfoList',
    method: 'get',
    params: query
  })
}

// 立案开庭-统计案件数量及金额
export function getLawInfoCount(data) {
  return request({
    url: '/caseManage/litigation/getLawInfoCount',
    method: 'post',
    data: data
  })
}