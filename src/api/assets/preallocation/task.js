import request from '@/utils/request';
//查询待启动预分案任务数量
export function startTaskNum(params) {
  return request({
    url: '/caseManage/taskBatch/startTaskNum',
    method: 'get',
    params
  });
}

//启动任务
export function startTask(data) {
  return request({
    url: '/caseManage/taskBatch/startTask',
    method: 'post',
    data
  });
}

//查看预分案任务列表
export function getTaskList(data) {
  return request({
    url: '/caseManage/taskBatch/list',
    method: 'get',
    params: data
  });
}

//撤销任务
export function revokeTask(data) {
  return request({
    url: '/caseManage/taskBatch/revoke',
    method: 'post',
    data
  });
}

//导出预分案案件
export function exportPreCase(data) {
  return request({
    url: '/caseManage/taskBatch/exportTask',
    method: 'post',
    data
  });
}

//导出预分案案件明细
export function exportPreCaseDetail(data) {
  return request({
    url: '/caseManage/taskBatch/exportTaskDetail',
    method: 'post',
    data
  });
}

//预分案明细下载
export function downloadPreCaseDetail(data) {
  return request({
    url: '/caseManage/taskBatch/downloadTaskDetail',
    method: 'post',
    data
  });
}

//预分案结果下载
export function downloadResult(data) {
  return request({
    url: '/caseManage/taskBatch/downloadDivisionResult',
    method: 'post',
    data
  });
}

//失败原因
export function failureReason(data) {
  return request({
    url: '/caseManage/taskBatch/selectFailReasonByTaskId',
    method: 'get',
    params: data
  });
}

//委案批次号下拉接口
export function selectAllPreEntrustBatchNo() {
  return request({
    url: '/caseManage/taskBatch/selectAllPreEntrustBatchNo',
    method: 'get'
  });
}