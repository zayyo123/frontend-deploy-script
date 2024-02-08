import request from '@/utils/request'

//获取页面限制字段信息
export function getSafetyCheck() {
  return request({
    url: '/caseManage/setup/legal/getSecurityVerification',
    method: 'get',
  })
}

//修改
export function updateSafetyCheck(data) {
  return request({
    url: '/caseManage/setup/legal/updateSecurityVerificationSwitch',
    method: 'post',
    data: data
  })
}