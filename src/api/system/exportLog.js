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

// 新增下载记录
export function addDownloadRecord(data) {
  return request({
    url: '/caseManage//case/download/addDownloadRecord',
    method: 'post',
    data
  })
}

// 下载记录
export function getDownloadRecord(query) {
  return request({
    url: '/caseManage/case/download/getDownloadRecord',
    method: 'get',
    params: query
  })
}