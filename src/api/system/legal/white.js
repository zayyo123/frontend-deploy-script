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