import request from '@/utils/request'

//判决与结果-查询列表
export function getJudgeList(query) {
  return request({
    url: '/caseManage/litigation/getJudgeList',
    method: 'get',
    params: query
  })
}

// 判决与结果-统计案件数量及金额
export function getJudgeCount(data) {
  return request({
    url: '/caseManage/litigation/getJudgeCount',
    method: 'post',
    data: data
  })
}