import request from '@/utils/request'

//查询数据概览信息
export function selectBatchDimension(query) {
  return request({
    url: '/caseManage/data/overview/selectList',
    method: 'get',
    params: query
  })
}

//查询资产批次维度最新数据
export function selectCensusBatch(query) {
  return request({
    url: '/caseManage/data/overview/selectCensusBatch',
    method: 'get',
    params: query
  })
}

//查询资产批次维度最新数据（新）
export function selectAssetBatch(data) {
  return request({
    url: '/caseManage/statistical/assetBatch',
    method: 'post',
    data: data
  })
}

//查询资产批次维度最新数据
export function selectCensusCreate(query) {
  return request({
    url: '/caseManage/data/overview/selectCensusCreate',
    method: 'get',
    params: query
  })
}

//根据条件查询时间维度数据
export function selectCensusTime(query) {
  return request({
    url: '/caseManage/data/overview/selectCensusTime',
    method: 'get',
    params: query
  })
}

//根据日期区间查询收益指标数据
export function selectCensusRevenue(query) {
  return request({
    url: '/caseManage/data/overview/selectCensusRevenue',
    method: 'get',
    params: query
  })
}

// 查询各类型机构数据统计
export function selectTeamTypeData(query) {
  return request({
    url: '/caseManage/data/overview/selectTeamTypeData',
    method: 'get',
    params: query
  })
}

// 折线图数据接口
export function lineChartData(query) {
  return request({
    url: '/caseManage/data/overview/lineChartData',
    method: 'get',
    params: query
  })
}

// 导出机构维度数据
export function exportInstitutionalData(query) {
  return request({
    url: '/caseManage/data/overview/exportCensusCreate',
    method: 'post',
    data: query,
    responseType: 'blob'
  })
}
// 折线图数据接口
export function newLineChartData(data) {
  return request({
    url: '/caseManage/statistical/assetScale',
    method: 'post',
    data: data
  })
}

// 查询资产概览数据
export function getAssetSummary(data) {
  return request({
    url: '/caseManage/statistical/assetSummary',
    method: 'post',
    data: data
  })
}


// 查询机构维度表二级资产包维度数据
export function selectCensusCreateSecond(query) {
  return request({
    url: '/caseManage/data/overview/selectCensusCreateSecond',
    method: 'get',
    params: query
  })
}

// 更新剩余本金
export function updatePrincipal(query) {
  return request({
    url: '/caseManage/data/overview/updatePrincipal',
    method: 'post',
    data: query
  })
}

// 查询更新历史
export function selectUpdatePrincipalHistory(query) {
  return request({
    url: '/caseManage/data/overview/selectUpdatePrincipalHistory',
    method: 'get',
    params: query
  })
}