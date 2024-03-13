import request from '@/utils/request'

//获取机构审批设置
export function selectApprovalSet(id) {
  return request({
    url: `/team/create/selectApprovalSettings/${id}`,
    method: 'get'
  })
}

//获取审批详情
export function selectApprovalSteps(query) {
  return request({
    url: `/team/create/selectApprovalSteps`,
    method: 'get',
    params: query
  })
}

//获取角色下拉
export function selectRole(id) {
  return request({
    url: `/team/create/selectRole/` + id,
    method: 'get',
  })
}

//根据角色查询员工
export function selectEmployeesRole(query) {
  return request({
    url: `/team/create/selectEmployeesRole`,
    method: 'get',
    params: query
  })
}

//新增/修改/删除审批流程信息 create/updateApprovalSteps
export function updateApprovalSteps(data) {
  return request({
    url: `/team/create/updateApprovalSteps`,
    method: 'post',
    data: data
  })
}

//获取机构部门架构
export function selectDeptTreeType(id) {
  return request({
    url: `/team/create/selectDeptTreeType/${id}`,
    method: 'get'
  })
}

//机构员工列表
export function selectEmployees(query) {
  return request({
    url: `/team/create/selectEmployees`,
    method: 'get',
    params: query
  })
}