import request from '@/utils/request'

// 查询月度分案列表
export function getMonthlyList(query) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/selectList',
    method: 'get',
    params: query
  })
}

// 查询打开日期范围
export function getOpenDateRange(query) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/selectOpenDateRange',
    method: 'get',
    params: query
  })
}

// 查询所有产品
export function getAllOwnerName(query) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/selectAllOwnerName',
    method: 'get',
    params: query
  })
}

// 修改打开日期范围
export function editOpenDateRange(data) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/editOpenDateRange',
    method: 'post',
    data: data
  })
}

// 机构名称下拉
export function getOrganizationName(query) {
  return request({
    url: '/dispose/create/select',
    method: 'get',
    params: query
  })
}

// 查询月度分案详情
export function getMonthlyCaseAllocationById(query) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/selectById',
    method: 'get',
    params: query
  })
}

// 已查阅、不通过
export function updateReviewed(data) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/updateReviewed',
    method: 'post',
    data: data
  })
}

//下载催员
export function downloadCollectors(data) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/downloadReminderExcel',
    method: 'get',
    params: data,
    responseType: 'blob'
  })
}

//资产包下拉接口
export function getPackageName(query) {
  return request({
    url: '/caseManage/monthlyCaseAllocation/selectAllPackage',
    method: 'get',
    params: query
  })
}