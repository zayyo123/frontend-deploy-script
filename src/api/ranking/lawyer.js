import request from '@/utils/request'

export function TeamRanking(query) {
  return request({
    url: '/caseManage/rankingManage/getTeamRanking',
    method: 'get',
    params: query
  })
}
