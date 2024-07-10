import request from '@/utils/request'

export function TeamRanking(query) {
  return request({
    url: '/caseManage/rankingManage/getTeamRanking',
    method: 'get',
    params: query
  })
}

// 律所排名导出
export function downTeamRanking(data) {
  return request({
    url: '/caseManage/rankingManage/exportTeamRanking',
    method: 'post',
    data: data,
    responseType: "blob"
  })
}

