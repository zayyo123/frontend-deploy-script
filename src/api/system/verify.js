import request from '@/utils/request'

// 查询审批列表
export function listapprove(query) {
  return request({
    url: '/caseManage/approve/setup/list',
    method: 'get',
    params: query
  })
}

// 查询审批流程列表
export function getProcedures(code) {
  return request({
    url: '/caseManage/approve/setup/getProcedures',
    method: 'get',
    params: { approveCode: code}
  })
}

// 编辑审批流程
export function editProcedure(data) {
  return request({
    url: '/caseManage/approve/setup/editProcedure',
    method: 'post',
    data: data
  })
}

// 查询审批流程修改记录
export function getModifyRecordList(query) {
  return request({
    url: '/caseManage/approve/setup/modifyRecord',
    method: 'get',
    params: query
  })
}

// 查询修改审批历史记录
export function selectWithApproveHistory(query) {
  return request({
    url: '/caseManage/approve/setup/selectWithApproveHistory',
    method: 'get',
    params: query
  })
}

// 查询新审批列表
export function zcGetApprovalType(query) {
  return request({
    url: '/caseManage/zws_zc_approve/zcGetApprovalType',
    method: 'get',
    params: query
  })
}

// 查询新审批流程列表
export function getNewProcedures(data) {
  return request({
    url: '/caseManage/zws_zc_approve/zcGetApprovalSettings',
    method: 'post',
    data: data
  })
}
// 编辑新审批流程
export function editNewProcedure(data) {
  return request({
    url: '/caseManage/zws_zc_approve/zcSaveApproveSetUp',
    method: 'post',
    data: data
  })
}
