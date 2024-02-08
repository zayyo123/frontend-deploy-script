import request from '@/utils/request'

//获取页面限制字段信息
export function getPageLimit() {
  return request({
    url: '/caseManage/setup/legal/getPageLimit',
    method: 'get',
  })
}

//修改
export function updatePageLimit(data) {
  return request({
    url: '/caseManage/setup/legal/updatePageLimit',
    method: 'post',
    data: data
  })
}