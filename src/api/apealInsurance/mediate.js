import request from '@/utils/request'

//调解案件-查询列表
export function getPhoneMediationList(query) {
  return request({
    url: '/caseManage/litigation/getPhoneMediationList',
    method: 'get',
    params: query
  })
}

// 调解案件-统计案件数量及金额
export function getPhoneMediationCount(data) {
  return request({
    url: '/caseManage/litigation/getPhoneMediationCount',
    method: 'post',
    data: data
  })
}

