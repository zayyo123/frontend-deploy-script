import request from '@/utils/request'

//催收员下拉 team/getOdvOption
export function getOdvOption(teamId) {
  return request({
    url: '/caseManage/team/getOdvOption',
    method: 'get',
    params: {teamId: teamId}
  })
}

//每日联系情况
export function dailyContactInfo(query) {
  return request({
    url: '/caseManage/record/urge/team/dailyContactInfo',
    method: 'get',
    params: query
  })
}

//催收状态分布
export function urgeStateDistribution(query) {
  return request({
    url: '/caseManage/record/urge/team/urgeStateDistribution',
    method: 'get',
    params: query
  })
}

//催记报表-联络结果
export function urgeStateDistributionContact(query) {
  return request({
    url: '/caseManage/record/urge/team/urgeStateDistributionContact',
    method: 'get',
    params: query
  })
}

//催记记录列表
export function getUrgeTeamList(query) {
  return request({
    url: '/caseManage/record/urge/team/list',
    method: 'get',
    params: query
  })
}

//催记详情
export function getUrgeDetailList(query) {
  return request({
    url: '/caseManage/record/urge/list',
    method: 'get',
    params: query
  })
}

//机构分析-回款跟进
export function operationalAnalysis(query) {
  return request({
    url: '/caseManage/team/operationalAnalysis',
    method: 'get',
    params: query
  })
}

//获取团队接案规则
export function getTeamAcceptRule(query) {
  return request({
    url: '/caseManage/team/acceptRule/getTeamAcceptRule',
    method: 'get',
    params: query
  })
}

//编辑团队接案规则
export function editTeamAcceptRule(data) {
  return request({
    url: '/caseManage/team/acceptRule/editTeamAcceptRule',
    method: 'post',
    data: data
  })
}