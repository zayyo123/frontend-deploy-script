import request from '@/utils/request'

//材料寄送统计 - 查询列表
export function getMaterialList(query) {
  return request({
    url: '/appeal/team/selectMaterialDeliveryList',
    method: 'get',
    params: query
  })
}

// 材料寄送统计 - 统计案件数量及金额
export function getMaterialCount(data) {
  return request({
    url: '/appeal/team/selectMaterialDeliveryMoney',
    method: 'post',
    data: data
  })
}

