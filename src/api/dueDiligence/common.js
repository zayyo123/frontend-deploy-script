import request from '@/utils/request'

//获取选项列表
export function getPayMethodOption(query) {
  return request({
    url: 'testUrl/caseManage/acquisition/selectRule',
    method: 'get',
    params: query
  })
}