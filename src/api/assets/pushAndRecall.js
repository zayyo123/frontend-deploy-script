import request from '@/utils/request'

/** 推送/撤回导入记录列表 */
export function selectPushRecallImportLogList(query) {
  return request({
    url: '/caseManage/external/pushRecallImportLogList',
    method: 'get',
    params: query
  })
}

/** @deprecated 使用 selectPushRecallImportLogList */
export function selectExternalAliPushRecordList(query) {
  return selectPushRecallImportLogList(query)
}

/** @deprecated 使用 selectPushRecallImportLogList */
export function selectExternalAliRevokeRecordList(query) {
  return selectPushRecallImportLogList(query)
}

/** 执行状态列表 */
export function getExternalAliExecStatus() {
  return request({
    url: '/caseManage/case/manage/externalAliOperation/getExecStatus',
    method: 'get'
  })
}

/** 操作类型列表 bizType: push | revoke */
export function getExternalAliOperationTypes(bizType) {
  return request({
    url: '/caseManage/case/manage/externalAliOperation/getOperationTypes',
    method: 'get',
    params: { bizType }
  })
}

/** 推送记录-源文件下载（导入源文件 / 选中案件ID文件） */
export function exportExternalAliPushRecordSource(params) {
  return request({
    url: '/caseManage/case/manage/externalPushRecord/exportSource',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/** 推送记录-失败明细下载 */
export function exportExternalAliPushRecordFail(params) {
  return request({
    url: '/caseManage/case/manage/externalPushRecord/exportFail',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/** 撤回记录-源文件下载 */
export function exportExternalAliRevokeRecordSource(params) {
  return request({
    url: '/caseManage/case/manage/externalRevokeRecord/exportSource',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/** 撤回记录-失败明细下载 */
export function exportExternalAliRevokeRecordFail(params) {
  return request({
    url: '/caseManage/case/manage/externalRevokeRecord/exportFail',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
