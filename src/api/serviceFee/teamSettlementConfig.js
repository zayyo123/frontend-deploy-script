import request from '@/utils/request'

//配置列表
export function teamSettlementConfigList(query, config = {}) {
  return request({
    url: '/caseManage/team-settlement-config/list',
    method: 'get',
    params: query,
    ...config
  })
}

// 配置详情
export function configDetail(id) {
  return request({
    url: '/caseManage/team-settlement-config/detail/' + id,
    method: 'get',
  })
}

// 新增或修改配置
export function addOrUpdateConfig(data) {
  return request({
    url: '/caseManage/team-settlement-config/addOrUpdate',
    method: 'post',
    data
  })
}

// 状态开关
export function updateStatusConfig(data) {
  return request({
    url: '/caseManage/team-settlement-config/updateStatus',
    method: 'post',
    data 
  })
}

// 配置修改记录
export function configChangeLog(id) {
  return request({
    url: '/caseManage/team-settlement-config/changeLog/' + id,
    method: 'get',
  })
}

// 删除配置
export function configDel(data) {
  return request({
    url: '/caseManage/team-settlement-config/del',
    method: 'post',
    data
  })
}

// 方案类型下拉
export function getSolutionTypeList(query) {
  return request({
    url: '/caseManage/solution-type/getSolutionTypeList',
    method: 'get',
    params: query,
  })
} 
// 添加类型
export function solutionTypeAdd(data) {
  return request({
    url: '/caseManage/solution-type/add',
    method: 'post',
    data
  })
} 