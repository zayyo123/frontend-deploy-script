import request from '@/utils/request'

// 查询参列表
export function selectList (query) {
  return request({
    url: '/caseManage/numberDetectionBatch/selectList',
    method: 'get',
    params: query
  })
}

// 提交检测
export function importData (data) {
  return request({
    url: '/caseManage/numberDetectionBatch/importData',
    method: 'post',
    data: data
  })
}

// 删除
export function deleteData (data) {
  return request({
    url: `/caseManage/numberDetectionBatch/delete/${data.id}`,
    method: 'post',
    data: data
  })
}

// 导出号码检测结果
export function exportFile (data) {
  return request({
    url: '/caseManage/numberDetectionBatch/export',
    method: 'post',
    data: data,
    params: data
  })
}

// 号码检测详情
export function selectListDetails (query) {
  return request({
    url: '/caseManage/numberDetectionDetails/selectList',
    method: 'get',
    params: query
  })
}

// 统计
export function selectCount (query) {
  return request({
    url: '/caseManage/numberDetectionDetails/selectCount',
    method: 'get',
    params: query
  })
}
