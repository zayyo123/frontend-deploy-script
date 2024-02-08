import request from '@/utils/request'

//根据时间查询团队评价信息
export function selectEvaluate(query = {}) {
    return request({
      url: '/team/create/selectEvaluate',
      method: 'get',
      params: query
    })
  }

//根据时间查询团队评价信息
export function selectEvaluationForm(query) {
  return request({
    url: '/team/create/selectEvaluationForm',
    method: 'get',
    params: query
  })
}

export function insertEvaluationForm(data) {
  return request({
    url: '/team/create/insertEvaluationForm',
    method: 'post',
    data:data
  })
}
export function exportData(data) {
  return request({
    url: '/team/create/export',
    method: 'post',
    data:data
  })
}

//根据时间查询团队评价信息
export function selectRepaymentScore(query) {
  return request({
    url: '/team/create/selectTeamIdEvaluate',
    method: 'get',
    params: query
  })
}
