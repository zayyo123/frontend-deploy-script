import request from '@/utils/request'

//机构菜单列表
export function selectTeamMenuTemplate(params) {
  const query = {}
  if (params) {
    query.menuId = params.menuId
  }
  return request({
    url: '/dispose/settings/selectMenuTemplate',
    method: 'get',
    params: query
  })
}
//新增机构菜单
export function insertTeamMenuTemplate(data) {
  return request({
    url: '/dispose/settings/insertMenuTemplate',
    method: 'post',
    data
  })
}
//修改模版菜单
export function updateTeamMenuTemplate(data) {
  return request({
    url: '/dispose/settings/updateMenuTemplate',
    method: 'put',
    data
  })
}
//删除模版菜单
export function deleteTeamMenuTemplate(params) {
  return request({
    url: '/dispose/settings/deleteMenuTemplate/' + params.menuId,
    method: 'delete',
    params
  })
}