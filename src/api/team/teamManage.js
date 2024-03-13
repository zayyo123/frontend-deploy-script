import request from '@/utils/request'

//获取机构审批设置
export function selectApprovalSet(id) {
  return request({
    url: `/caseManage/create/selectApprovalSettings/${id}`,
    method: 'get'
  })
}

//获取审批详情
export function selectApprovalSteps(query) {
  return request({
    url: `/caseManage/create/selectApprovalSteps`,
    method: 'get',
    params: query
  })
}

//获取角色下拉
export function selectRole(id) {
  return request({
    url: `/caseManage/create/selectRole/` + id,
    method: 'get',
  })
}

//根据角色查询员工
export function selectEmployeesRole(query) {
  return request({
    url: `/caseManage/create/selectEmployeesRole`,
    method: 'get',
    params: query
  })
}

//新增/修改/删除审批流程信息 create/updateApprovalSteps
export function updateApprovalSteps(data) {
  return request({
    url: `/caseManage/create/updateApprovalSteps`,
    method: 'post',
    data: data
  })
}

//获取机构部门架构
export function selectDeptTreeType(id) {
  return request({
    url: `/caseManage/create/selectDeptTreeType/${id}`,
    method: 'get'
  })
}

//机构员工列表
export function selectEmployees(query) {
  return request({
    url: `/caseManage/create/selectEmployees`,
    method: 'get',
    params: query
  })
}