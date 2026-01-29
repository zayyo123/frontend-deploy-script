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

// 查询机构维度统计金额
export function selectCensusCreateCount(query) {
  return request({
    url: '/caseManage/data/overview/selectCensusCreateCount',
    method: 'get',
    params: query
  })
}


