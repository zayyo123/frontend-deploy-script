import request from '@/utils/request'

// 资产包下拉
export function packageOptions(query) {
  return request({
    url: '/caseManage/assetPackageRepayment/packageOptions',
    method: 'get',
    params: query
  })
}

// 冲账弹窗
export function getOffsetEntryInfo(billPsId) {
  return request({
    url: '/caseManage/financial/bill/offset/info/'+billPsId,
    method: 'get'
  })
}

// 新增冲账
export function addOffsetEntry(data) {
  return request({
    url: '/caseManage/financial/bill/offset/add',
    method: 'post',
    data: data
  })
}

// 冲账列表
export function offsetEntryList(query) {
  return request({
    url: '/caseManage/financial/bill/offset/list',
    method: 'get',
    params: query
  })
}

// 对账列表
export function assetPackageRepaymentList(query) {
  return request({
    url: '/caseManage/assetPackageRepayment/list',
    method: 'get',
    params: query
  })
}

// 更新对账列表数据
export function updateAssetPackageRepayment(data) {
  return request({
    url: '/caseManage/assetPackageRepayment/generate',
    method: 'post',
    data: data
  })
}

// 详情列表 
export function assetPackageRepaymentDetailList(query) {
  return request({
    url: '/caseManage/assetPackageRepayment/detail/list',
    method: 'get',
    params: query
  })
}