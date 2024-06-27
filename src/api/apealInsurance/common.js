import request from '@/utils/request'

//获取法院名称下拉框
export function getCourtNameOptions(query) {
  return request({
    url: '/caseManage/litigation/getCourtNameOptions',
    method: 'get',
    params: query
  })
}

// 根据调诉状态小阶段统计机构案件数量
export function getCaseSmallStageCount(data) {
  return request({
    url: '/caseManage/litigation/caseSmallStageCount',
    method: 'post',
    data: data
  })
}