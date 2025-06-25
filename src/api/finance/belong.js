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
export function getBillDetails(id) {
  return request({
    url: '/caseManage/financial/bill/get',
    method: 'get',
    params: { id: id }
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
export function deleteBill(id) {
  return request({
    url: '/caseManage/financial/bill/deleted',
    method: 'post',
    data: { id: id }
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