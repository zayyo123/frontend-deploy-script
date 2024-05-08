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

// 获取合规设置增加资料链接有效期的设置
export function getDataRetrieval() {
  return request({
    url: '/caseManage/setup/legal/getDataRetrieval',
    method: 'get',
  })
}
// 获取合规设置增加资料链接有效期的设置
export function updaetDataRetrieval(data) {
  return request({
    url: '/caseManage/setup/legal/updaetDataRetrieval',
    method: 'post',
    data
  })
}