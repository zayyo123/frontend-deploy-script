import request from '@/utils/request'

//获取法院名称下拉框
export function getCourtNameOptions(query) {
  return request({
    url: '/caseManage/litigation/getCourtNameOptions',
    method: 'get',
    params: query
  })
}