import request from '@/utils/request'

//获取列表
export function getbelongList(query) {
  return request({
    url: '/caseManage/financial/bill/list',
    method: 'get',
    params: query
  })
}

//获取账单详情
export function getBillDetails(params) {
  return request({
    url: '/caseManage/financial/bill/get',
    method: 'get',
    params
  })
}

//编辑
export function editBill(data) {
  return request({
    url: '/caseManage/financial/bill/edit',
    method: 'post',
    data: data
  })
}

//删除
export function deleteBill(data) {
  return request({
    url: '/caseManage/financial/bill/deleted',
    method: 'post',
    data
  })
}
//批量删除
export function batchDeleteBill(data) {
  return request({
    url: '/caseManage/financial/bill/deletedS',
    method: 'post',
    data: data
  })
}

//解除关联
export function disassociateBill(id) {
  return request({
    url: '/caseManage/financial/bill/disassociate',
    method: 'post',
    data: { id: id }
  })
}

//单个修正案件回款明细
export function updateCorrectionApi(data) {
  return request({
    url: '/caseManage/financial/bill/updateCorrection',
    method: 'post',
    data
  })
}
//根据excel表内容更新表格数据
export function financialUploadDataApi(data) {
  return request({
    url: '/caseManage/financial/bill/updateExcelData',
    method: 'post',
    data
  })
}

//更新归属时间和锁定时间
export function financialUpdateBelongTimeApi(data) {
  return request({
    url: '/caseManage/financial/bill/updateBelongTime',
    method: 'post',
    data
  })
}
//上传修正模版
export function uploadFileListApi(data) {
  return request({
    url: '/caseManage/financial/bill/uploadFileList',
    method: 'post',
    data
  })
}

// 获取所有机构名称
export function selectAllTeamNameApi() {
  return request({
    url: '/caseManage/financial/bill/selectAllTeamName',
    method: 'get'
  })
}

// 查询委案批次号
export function selectEntrustingCaseBatchNumApi() {
  return request({
    url: '/caseManage/financial/bill/selectEntrustingCaseBatchNum',
    method: 'get'
  })
}

// 批次号
export function selectBatchNumApi() {
  return request({
    url: '/caseManage/caseManage/selectBatchNum',
    method: 'get'
  })
}

//获取统计数据
export function countBill(params) {
  return request({
    url: '/caseManage/financial/bill/countBill',
    method: 'get',
    params
  })
}