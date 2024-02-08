import request from '@/utils/request'

//获取水印字段信息
export function getWatermark() {
  return request({
    url: '/caseManage/setup/legal/getWatermark',
    method: 'get',
  })
}

//修改水印字段信息
export function updateWatermark(data) {
  return request({
    url: '/caseManage/setup/legal/updateWatermark',
    method: 'post',
    data: data
  })
}