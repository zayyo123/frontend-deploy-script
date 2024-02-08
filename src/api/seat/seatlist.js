import request from '@/utils/request'

// 查询参列表
export function sipList(query) {
  return request({
    url: '/caseManage/call/sip/list',
    method: 'get',
    params: query
  })
}

// 数据同步
export function sipDataSync(data) {
  return request({
    url: '/caseManage/call/sip/dataSync',
    method: 'post',
    data: data
  })
}