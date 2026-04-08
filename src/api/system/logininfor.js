import request from '@/utils/request'

// 查询登录日志列表
export function list(query) {
  return request({
    url: '/system/logininfor/list',
    method: 'get',
    params: query
  })
}
// 查询登录日志列表
export function getListData(query) {
  return request({
    url: '/system/statistics/list',
    method: 'get',
    params: query
  })
}

//查询详细的登录日志
export function getLogininfor(query) {
  return request({
    url: '/system/statistics/details',
    method: 'get',
    params: query
  })
}

// 删除登录日志
export function delLogininfor(infoId) {
  return request({
    url: '/system/logininfor/' + infoId,
    method: 'delete'
  })
}

// 清空登录日志
export function cleanLogininfor() {
  return request({
    url: '/system/logininfor/clean',
    method: 'delete'
  })
}

// 所属公司下拉
export function selectDeptName() {
  return request({
    url: '/system/logininfor/selectDeptName',
    method: 'get'
  })
}
