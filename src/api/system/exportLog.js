import request from '@/utils/request'

// 查询登录日志列表
export function getNoteList(query) {
  return request({
    url: '/caseManage/asset/exportLog/getList',
    method: 'get',
    params: query
  })
}

// 查询登录日志列表
export function getExportClass(query) {
  return request({
    url: '/caseManage/asset/exportLog/getExportClass',
    method: 'get',
    params: query
  })
}