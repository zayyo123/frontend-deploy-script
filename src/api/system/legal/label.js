import request from '@/utils/request'

//获取标签
export function getLabel() {
  return request({
    url: '/caseManage/setup/legal/getLabel',
    method: 'get',
  })
}

//修改标签
export function updateLabel(data) {
  return request({
    url: '/caseManage/setup/legal/updateLabel',
    method: 'post',
    data: data
  })
}