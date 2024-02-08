import request from '@/utils/request'

//获取信息安全字段
export function getInfoSecurity() {
  return request({
    url: '/caseManage/setup/legal/getInfoSecurity',
    method: 'get',
  })
}

//安全字段-更改状态
export function updaetInfoSecurityState(data) {
  return request({
    url: '/caseManage/setup/legal/updaetInfoSecurityState',
    method: 'post',
    data: data
  })
}