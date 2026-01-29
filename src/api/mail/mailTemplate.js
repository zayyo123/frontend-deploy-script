import request from '@/utils/request'

// 查询邮件模板列表
export function getMailTemplateList(query) {
  return request({
    url: '/caseManage/email/template/list',
    method: 'get',
    params: query
  })
}

// 查询邮件模板详情
export function getMailTemplateDetail(id) {
  return request({
    url: '/caseManage/email/template/' + id,
    method: 'get'
  })
}

// 新增邮件模板
export function addMailTemplate(data) {
  return request({
    url: '/caseManage/email/template',
    method: 'post',
    data: data
  })
}

// 修改邮件模板
export function updateMailTemplate(data) {
  return request({
    url: '/caseManage/email/template',
    method: 'put',
    data: data
  })
}

// 删除邮件模板
export function deleteMailTemplate(id) {
  return request({
    url: '/caseManage/email/template/' + id,
    method: 'delete'
  })
}

// 获取模板参数列表
export function getTemplateVariables() {
  return request({
    url: '/caseManage/email/template/variables',
    method: 'get'
  })
}