import request from '@/utils/request'

//机构分组统计
export function selectClassTeam() {
  return request({
    url: '/dispose/create/selectGrouping',
    method: 'get'
  })
}

//获取机构树结构 team/getTeamTree
export function getTeamTree() {
  return request({
    url: '/caseManage/team/getTeamTree',
    method: 'get'
  })
}

// 获取签章下拉
export function getAppealTeam() {
  return request({
    url: '/caseManage/team/getAppealTeamTree',
    method: 'get'
  })
}

//机构类别
export function selectDictData() {
  return request({
    url: '/dispose/create/selectDictData',
    method: 'get'
  })
}

//获取机构下拉列表
export function getTeamTreeOptions() {
  return request({
    url: '/caseManage/team/getTeamOption',
    method: 'get'
  })
}

// 查询机构列表
export function listTeam(query = {}) {
  return request({
    url: '/dispose/create/selectState',
    method: 'get',
    params: query
  })
}

//机构信息校验
export function verification(data) {
  return request({
    url: '/dispose/create/verification',
    method: 'post',
    data: data
  })
}

//创建机构
export function createTeam(data) {
  return request({
    url: '/dispose/create/team',
    method: 'post',
    data: data
  })
}

//批量修改机构状态
export function editTeamStatus(data) {
  return request({
    url: '/dispose/create/cooperation',
    method: 'put',
    data: data
  })
}

//批量重置密码
export function resetPassword(data) {
  return request({
    url: '/dispose/create/password',
    method: 'put',
    data: data
  })
}

//目标设置
export function updateTargets(data) {
  return request({
    url: '/dispose/create/updateTargets',
    method: 'put',
    data: data
  })
}

//获取机构信息
export function teamInfo(id) {
  return request({
    url: '/dispose/create/selectOne/' + id,
    method: 'get'
  })
}

//编辑机构信息
export function editTeamInfo(data) {
  return request({
    url: '/dispose/create/create',
    method: 'put',
    data: data
  })
}

//增加机构文件信息
export function addTeamFiles(data) {
  return request({
    url: '/dispose/create/addFiles',
    method: 'post',
    data: data
  })
}

//删除机构文件信息
export function deleteTeamFile(id) {
  return request({
    url: '/dispose/file/delete/' + id,
    method: 'put'
  })
}

//修改标签信息
export function editLabel(data) {
  return request({
    url: '/dispose/create/label',
    method: 'put',
    data: data
  })
}

//获取机构安全设置信息
export function teamSafeInfo(id) {
  return request({
    url: '/dispose/create/selectId/' + id,
    method: 'get',
  })
}

//修改安全设置开关状态
export function changeSafeStatus(data) {
  return request({
    url: '/dispose/create/updateStates',
    method: 'put',
    data: data
  })
}

//获取实名账号列表
export function selectAuthentication(query) {
  return request({
    url: '/dispose/create/selectAuthentication',
    method: 'get',
    params: query
  })
}

//人工通过员工实名认证
export function manualCertification(data) {
  return request({
    url: '/dispose/create/manualCertification',
    method: 'post',
    data: data
  })
}

//脱敏设置列表开关 
export function changSecrecys(data) {
  return request({
    url: '/dispose/create/updateDesensitization',
    method: 'put',
    data: data
  })
}

//水印字段修改
export function changeWatermark(data) {
  return request({
    url: '/dispose/create/updateWatermark',
    method: 'put',
    data: data
  })
}

//导出数据修改
export function changeDownloadStatus(data) {
  return request({
    url: '/dispose/create/downloadStatus',
    method: 'put',
    data: data
  })
}

//导出数据修改
export function editMenuStatus(data) {
  return request({
    url: '/dispose/create/updateTeamExport',
    method: 'put',
    data: data
  })
}

//获取白名单
export function getWhites(query) {
  return request({
    url: '/dispose/create/selectWhite',
    method: 'get',
    params: query
  })
}

//添加白名单
export function addWhites(data) {
  return request({
    url: '/dispose/create/addWhite',
    method: 'post',
    data: data
  })
}

//编辑白名单
export function updateWhite(data) {
  return request({
    url: '/dispose/create/updateWhite',
    method: 'put',
    data: data
  })
}

//删除白名单
export function deleteWhite(data) {
  return request({
    url: '/dispose/create/deleteWhite',
    method: 'put',
    data: data
  })
}

//修改列表白名单状态
export function updateListWhiteState(data) {
  return request({
    url: '/dispose/create/updateState',
    method: 'put',
    data: data
  })
}

//机构类型枚举查询
export function OrganizationType(query) {
  return request({
    url: '/dispose/create/OrganizationType',
    method: 'get',
    params: query
  })
}

//获取导出设置列表
export function getTeamExportList(query) {
  return request({
    url: '/dispose/create/getTeamExportList',
    method: 'get',
    params: query
  })
}

// 获取树状机构
export function getTreeNodeLevel(query) {
  return request({
    url: '/caseManage/team/getTreeNodeLevel',
    method: 'get',
    params: query
  })
}

// 查询机构目标列表
export function selectTargetsList(query) {
  return request({
    url: '/dispose/create/selectTargetsList',
    method: 'get',
    params: query
  })
}

// 查询机构目标统计
export function selectTargetsCount(query) {
  return request({
    url: '/dispose/create/selectTargetsCount',
    method: 'get',
    params: query
  })
}

// 批量导出机构目标
export function exportTargets(data) {
  return request({
    url: '/dispose/create/exportTargets',
    method: 'post',
    data: data,
    responseType: 'blob'
  })
}

// 批量编辑目标
export function batchUpdateTargets(data) {
  return request({
    url: '/dispose/create/batchUpdateTargets',
    method: 'put',
    data: data
  })
}

// 批量导入机构目标
export function importTargets(data) {
  return request({
    url: '/dispose/create/importTargets',
    method: 'post',
    data: data
  })
}

// 获取邮箱列表
export function getEmailList(query) {
  return request({
    url: '/dispose/create/getEmailList',
    method: 'get',
    params: query
  })
}

// 获取邮件模板列表
export function getEmailTemplateList(query) {
  return request({
    url: '/dispose/create/getEmailTemplateList',
    method: 'get',
    params: query
  })
}

// 获取邮件模板内容
export function getEmailTemplateContent(query) {
  return request({
    url: '/dispose/create/getEmailTemplateContent',
    method: 'get',
    params: query
  })
}

// 发送邮件
export function sendEmail(data) {
  return request({
    url: '/dispose/create/sendEmail',
    method: 'post',
    data: data
  })
}
