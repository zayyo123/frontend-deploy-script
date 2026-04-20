import request from '@/utils/request'

// 列表
export function settlementOrdersList(query) {
  return request({
    url: '/caseManage/settlement_orders/list',
    method: 'get',
    params: query,
  })
}
// 统计各状态结算数据数量
export function countSettlementStatus(query) {
  return request({
    url: '/caseManage/settlement_orders/countSettlementStatus',
    method: 'get',
    params: query,
  })
}
// 发送结算数据
export function sendSettlement(data) {
  return request({
    url: '/caseManage/settlement_orders/sendSettlement',
    method: 'post',
    data
  })
}
// 批量下载结算文件
export function downloadSettlementFiles(data) {
  return request({
    url: '/caseManage/settlement_orders/downloadSettlementFiles',
    method: 'post',
    data
  })
}
// 邮件发送记录
export function emailLog(query) {
  return request({
    url: '/caseManage/email/log/getSettleOrderList',
    method: 'get',
    params: query,
  })
}
// 确认结算-上传付款凭证
export function uploadPaymentVoucher(data) {
  return request({
    url: '/caseManage/settlement_orders/uploadPaymentVoucher',
    method: 'post',
    data
  })
}
// 异议文件列表
export function SettlementFiles(query) {
  return request({
    url: '/caseManage/settlement_orders/getSettlementFiles',
    method: 'get',
    params: query,
  })
}
// 驳回上传
export function rejectTheUpload(data) {
  return request({
    url: '/caseManage/settlement_orders/rejectTheUpload',
    method: 'post',
    data
  })
}
// 查看文件
export function getFileList(query) {
  return request({
    url: '/caseManage/settlement_orders/getFileList',
    method: 'get',
    params: query,
  })
}
// 查看最新文件
export function getLatestFiles(query) {
  return request({
    url: '/caseManage/settlement_orders/getLatestFiles',
    method: 'get',
    params: query,
  })
}
// 下载文件
export function downloadFiles(data) {
  return request({
    url: '/caseManage/settlement_orders/downloadFiles',
    method: 'post',
    data,
    responseType: 'blob'
  })
}
// 机构奖惩列表
export function getBySourceType(query) {
  return request({
    url: '/caseManage/settlement_award/getBySourceType',
    method: 'get',
    params: query,
  })
}
// 新增机构奖惩
export function addAward(data) {
  return request({
    url: '/caseManage/settlement_award/addAward',
    method: 'post',
    data
  })
}
//删除机构奖惩
export function delAward(data) {
  return request({
    url: '/caseManage/settlement_award/delAward',
    method: 'post',
    data
  })
}
// 奖惩设置取消
export function deleteAward(data) {
  return request({
    url: '/caseManage/settlement_award/deleteAward',
    method: 'post',
    data
  })
}
// 去修正列表
export function getRepaymentDetailsList(query) {
  return request({
    url: '/caseManage/financial/bill/getRepaymentDetailsList',
    method: 'get',
    params: query,
  })
}
// 提交修正
export function correctRepaymentDetails(data) {
  return request({
    url: '/caseManage/settlement_correction/correctRepaymentDetails',
    method: 'post',
    data
  })
}