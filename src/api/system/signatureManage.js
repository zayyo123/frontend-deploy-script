import request from '@/utils/request'

// 签章管理-查询列表
export function getSignList(query) {
  return request({
    url: '/sign/law/sign/list',
    method: 'get',
    params: query
  })
}

// 新增
export function addSignList(data) {
  return request({
    url: '/sign/law/sign/add',
    method: 'post',
    data: data
  })
}

// 编辑
export function editSignList(data) {
  return request({
    url: '/sign/law/sign/edit',
    method: 'post',
    data: data
  })
}

// 删除
export function removeSignList(data) {
  return request({
    url: '/sign/law/sign/remove',
    method: 'post',
    data: data
  })
}

// 导出
export function exportSignList(data) {
  return request({
    url: '/sign/law/sign/export',
    method: 'post',
    data: data,
    responseType: "blob"
  })
}

// 获取导入批次列表
export function getImportBatchList(query) {
  return request({
    url: '/sign/law/sign/importBatch',
    method: 'get',
    params: query
  })
}