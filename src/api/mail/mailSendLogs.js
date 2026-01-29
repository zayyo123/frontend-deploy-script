import request from '@/utils/request'

// 查询邮件发送日志列表
export function getMailSendLogsList(query) {
  return request({
    url: '/caseManage/email/log/list',
    method: 'get',
    params: query
  })
}

// 获取统计数量
export function getMailSendLogsCount(query = {}) {
  return request({
    url: '/caseManage/email/log/count',
    method: 'get',
    params: query
  })
}
