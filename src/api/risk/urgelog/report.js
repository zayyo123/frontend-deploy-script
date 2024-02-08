import request from '@/utils/request'

// 每日情况
export function dailyContactInfo(query) {
  return request({
    url: '/caseManage/record/urge/dailyContactInfo',
    method: 'get',
    params: query
  })
}

// 催收状态分布--委外机构
export function urgeStateDistribution(query) {
  return request({
    url: '/caseManage/record/urge/urgeStateDistribution',
    method: 'get',
    params: query
  })
}

// 催收状态分布-联络结果
export function urgeStateDistributionContact(query) {
  return request({
    url: '/caseManage/record/urge/urgeStateDistributionContact',
    method: 'get',
    params: query
  })
}