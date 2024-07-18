import request from '@/utils/request'

//机构菜单列表 - 催收端
export function selectTeamMenuTemplateCs(params) {
  return request({
    url: '/dispose/settings/selectMenuTemplate',
    method: 'get',
    params: params
  })
}
//新增机构菜单 - 催收端
export function insertTeamMenuTemplateCs(data) {
  return request({
    url: '/dispose/settings/insertMenuTemplate',
    method: 'post',
    data
  })
}
//修改模版菜单 - 催收端
export function updateTeamMenuTemplateCs(data) {
  return request({
    url: '/dispose/settings/updateMenuTemplate',
    method: 'put',
    data
  })
}
//删除模版菜单 - 催收端
export function deleteTeamMenuTemplateCs(params) {
  return request({
    url: '/dispose/settings/deleteMenuTemplate/' + params.menuId,
    method: 'delete',
  })
}
//机构菜单列表 - 调诉端
export function selectTeamMenuTemplateTs(params) {
  return request({
    url: '/appeal/settings/selectMenuTemplate',
    method: 'get',
    params: params
  })
}
//新增机构菜单 - 调诉端
export function insertTeamMenuTemplateTs(data) {
  return request({
    url: '/appeal/settings/insertMenuTemplate',
    method: 'post',
    data
  })
}
//修改模版菜单 - 调诉端
export function updateTeamMenuTemplateTs(data) {
  return request({
    url: '/appeal/settings/updateMenuTemplate',
    method: 'put',
    data
  })
}
//删除模版菜单 - 调诉端
export function deleteTeamMenuTemplateTs(params) {
  return request({
    url: '/appeal/settings/deleteMenuTemplate/' + params.menuId,
    method: 'delete',
  })
}
//机构菜单列表 - 调解端
export function selectTeamMenuTemplateTj(params) {
  return request({
    url: '/mediate/settings/selectMenuTemplate',
    method: 'get',
    params: params
  })
}
//新增机构菜单 - 调解端
export function insertTeamMenuTemplateTj(data) {
  return request({
    url: '/mediate/settings/insertMenuTemplate',
    method: 'post',
    data
  })
}
//修改模版菜单 - 调解端
export function updateTeamMenuTemplateTj(data) {
  return request({
    url: '/mediate/settings/updateMenuTemplate',
    method: 'put',
    data
  })
}
//删除模版菜单 - 调解端
export function deleteTeamMenuTemplateTj(params) {
  return request({
    url: '/mediate/settings/deleteMenuTemplate/' + params.menuId,
    method: 'delete',
  })
}