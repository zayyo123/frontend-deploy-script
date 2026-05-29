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

// 对账状态下拉
export function assetPackageRepaymentStatusOptions(query) {
  return request({
    url: '/caseManage/assetPackageRepayment/statusOptions',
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

/** 对账完成 */
export function assetPackageRepaymentReconcileComplete(data) {
  return request({
    url: '/caseManage/assetPackageRepayment/reconciliation/complete',
    method: 'post',
    data
  })
}

/** 修改对账信息 */
export function assetPackageRepaymentUpdateReconcileMessage(data) {
  return request({
    url: '/caseManage/assetPackageRepayment/reconciliation/update',
    method: 'post',
    data
  })
}

/** 结算完成 */
export function assetPackageRepaymentSettlementComplete(data) {
  return request({
    url: '/caseManage/assetPackageRepayment/settlement/complete',
    method: 'post',
    data
  })
}

/** 查询结算信息 */
export function assetPackageRepaymentSettlementInfo(query) {
  return request({
    url: '/caseManage/assetPackageRepayment/settlement/info',
    method: 'get',
    params: query
  })
}

/** 修改结算信息 */
export function assetPackageRepaymentUpdateSettlementMessage(data) {
  return request({
    url: '/caseManage/assetPackageRepayment/settlement/update',
    method: 'post',
    data
  })
}