import request from '@/utils/request'

// 查询合规宣导李彪
export function getPersuadeLists(query) {
  return request({
    url: '/caseManage/setup/legal/getPersuadeLists',
    method: 'get',
    params: query
  })
}

// 获取宣导详情
export function getPersuade(id) {
  return request({
    url: '/caseManage/setup/legal/getPersuade',
    method: 'get',
    params: { id: id }
  })
}

// 获取宣导详情
export function selectPasswordTime() {
  return request({
    url: '/system/user/selectPasswordTime',
    method: 'get',
  })
}

//添加
export function addPersuade(data) {
  return request({
    url: '/caseManage/setup/legal/addPersuade',
    method: 'post',
    data: data
  })
}

//编辑
export function updatePersuade(data) {
  return request({
    url: '/caseManage/setup/legal/updatePersuade',
    method: 'post',
    data: data
  })
}

//删除
export function deletedPersuade(data) {
  return request({
    url: '/caseManage/setup/legal/deletedPersuade',
    method: 'post',
    data: data //id集合
  })
}

//登录宣导
export function getLoginPersuade() {
  return request({
    url: '/caseManage/setup/legal/getLoginPersuade',
    method: 'get',
  })
}