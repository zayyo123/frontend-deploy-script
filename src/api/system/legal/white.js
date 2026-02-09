import request from '@/utils/request'

//获取白名单列表
export function selectWhiteApi(params) {
    return request({
        url: '/caseManage/setup/legal/selectWhite',
        method: 'get',
        params
    })
}
//添加白名单
export function addWhitesApi(data) {
  return request({
    url: '/caseManage/setup/legal/addWhite',
    method: 'post',
    data: data
  })
}

//编辑白名单
export function updateWhiteApi(data) {
  return request({
    url: '/caseManage/setup/legal/updateWhite',
    method: 'put',
    data: data
  })
}

//删除白名单
export function deleteWhiteApi(data) {
  return request({
    url: '/caseManage/setup/legal/deleteWhite',
    method: 'put',
    data: data
  })
}

//修改列表白名单状态
export function updateListWhiteStateApi(data) {
  return request({
    url: '/caseManage/setup/legal/updateState',
    method: 'put',
    data: data
  })
}

//修改安全设置开关状态
export function changeSafeStatusApi(data) {
  return request({
    url: '/caseManage/setup/legal/updateWhiteLimit',
    method: 'post',
    data: data
  })
}

//获取白名单开关状态
export function getWhiteSwitchApi() {
  return request({
    url: '/caseManage/setup/legal/infoWithWhiteSwitch',
    method: 'get'
  })
}

//查询资产白名单用户列表
export function selectAllAssetsWhiteUserApi(params) {
  return request({
    url: '/caseManage/setup/legal/selectAllAssetsWhiteUser',
    method: 'get',
    params
  })
}

//新增资产白名单用户
export function insertAssetsWhiteUserApi(data) {
  return request({
    url: '/caseManage/setup/legal/insertAssetsWhiteUser',
    method: 'post',
    data
  })
}

//编辑资产白名单用户
export function updateAssetsWhiteUserApi(data) {
  return request({
    url: '/caseManage/setup/legal/updateAssetsWhiteUser',
    method: 'post',
    data
  })
}

//删除资产白名单用户
export function deleteByIpIdApi(data) {
  return request({
    url: '/caseManage/setup/legal/deleteByIpId',
    method: 'post',
    data
  })
}

//设置用户白名单开关
export function updateStateApi(data) {
  return request({
    url: '/caseManage/setup/legal/updateState',
    method: 'post',
    data
  })
}