import request from '@/utils/request'

// 查询团队列表
export function selectCooperation(query = {}) {
  return request({
    url: '/caseManage/create/selectCooperation',
    method: 'get',
    params: query
  })
}