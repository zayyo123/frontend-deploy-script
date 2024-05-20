import request from '@/utils/request'

// 获取路由
export const getRouters = () => {
  return request({
    url: '/system/menu/getRouters',
    method: 'get'
  })
}

//获取文件在线预览主机地址
export function getFileOnlinePreviewHost(query) {
  return request({
    url: '/caseManage/management/getFileOnlinePreviewHost',
    method: 'get',
    params: query
  })
}