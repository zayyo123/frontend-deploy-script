import request from '@/utils/request'

// 查询邮件列表
export function getMailList(query) {
  return request({
    url: '/caseManage/email/setting/list',
    method: 'get',
    params: query
  })
}

// 添加邮件
export function addMail(data) {
  return request({
    url: '/caseManage/email/setting',
    method: 'post',
    data: data
  })
}

// 根据邮箱生成域名
export function generateDomain(query) {
  return request({
    url: '/caseManage/email/setting/generateDomain',
    method: 'get',
    params: query
  })
}

// 更新邮件
export function updateMail(data) {
  return request({
    url: '/caseManage/email/setting',
    method: 'put',
    data: data
  })
}

// 删除邮件
export function deleteMail(id) {
  return request({
    url: '/caseManage/email/setting/' + id,
    method: 'delete'
  })
}

// 发送邮件
export function sendMail(data) {
  return request({
    url: '/caseManage/email/setting/send',
    method: 'post',
    data: data
  })
}