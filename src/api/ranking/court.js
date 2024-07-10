import request from '@/utils/request'

export function TeamRanking(query) {
  return request({
    url: '/caseManage/rankingManage/getTeamCourtRanking',
    method: 'get',
    params: query
  })
}

// 法院排名导出
export function downTeamRanking(data) {
  return request({
    url: '/caseManage/rankingManage/exportTeamCourtRanking',
    method: 'post',
    data: data,
    responseType: "blob"
  })
}

