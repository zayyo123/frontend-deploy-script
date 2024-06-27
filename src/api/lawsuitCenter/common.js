import request from '@/utils/request'

//获取支付方式的选项列表
export function getPayMethodOption(query) {
  return request({
    url: '/caseManage/caseManage/getPayMethodOption',
    method: 'get',
    params: query
  })
}