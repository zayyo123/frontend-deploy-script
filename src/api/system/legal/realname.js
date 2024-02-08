import request from '@/utils/request'

//获取实名
export function getVerifiedSwitch() {
  return request({
    url: '/caseManage/setup/legal/getVerifiedSwitch',
    method: 'get',
  })
}

//修改实名开关
export function updateVerifiedSwitch(data) {
  return request({
    url: '/caseManage/setup/legal/updateVerifiedSwitch',
    method: 'post',
    data: data
  })
}

//获取实名列表
export function getRealNameAuthList(query) {
  return request({
    url: '/caseManage/setup/legal/getRealNameAuthList',
    method: 'get',
    params: query
  })
}

//人工通过
export function manualPass(userIds) {
  return request({
    url: '/caseManage/setup/legal/manualPass',
    method: 'post',
    data: {userIds: userIds}
  })
}