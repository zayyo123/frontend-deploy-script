import request from '@/utils/request'

// 查询参列表
export function downloadTaskList(query) {
  return request({
    url: '/caseManage/call/downloadTask/list',
    method: 'get',
    params: query
  })
}

//任务状态下拉
export function getTaskStatus() {
  return request({
    url: '/caseManage/call/downloadTask/getTaskStatus',
    method: 'get',
  })
}