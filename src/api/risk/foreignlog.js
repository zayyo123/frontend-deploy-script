import request from '@/utils/request'

// 查询参列表
export function outsideList(query) {
  return request({
    url: '/caseManage/record/outside/monitor/list',
    method: 'get',
    params: query
  })
}