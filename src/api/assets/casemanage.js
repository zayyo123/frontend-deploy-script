import request from "@/utils/request";

//分配状态
export function getAllocatedState() {
  return request({
    url: "/caseManage/case/start/getAllocatedState",
    method: "get",
  });
}

//结清状态
export function getSettleState() {
  return request({
    url: "/caseManage/case/start/getSettleState",
    method: "get",
  });
}

//案件状态
export function getCaseState() {
  return request({
    url: "/caseManage/case/start/getCaseState",
    method: "get",
  });
}

//跟进状态
export function getFollowUpState() {
  return request({
    url: "/caseManage/case/start/getFollowUpState",
    method: "get",
  });
}

//催收状态
export function getUrgeState() {
  return request({
    url: "/caseManage/case/start/getUrgeState",
    method: "get",
  });
}

//批次下拉
export function getBatchNums() {
  return request({
    url: "/caseManage/case/start/getBatchNums",
    method: "get",
  });
}

//获取委案批次号
export function getEntrustingCaseBatchNums() {
  return request({
    url: "/caseManage/case/start/getEntrustingCaseBatchNums",
    method: "get",
  });
}

//转让方下拉
export function getOwners() {
  return request({
    url: "/caseManage/case/start/getOwners",
    method: "get",
  });
}

//省份下拉
export function getProvinces() {
  return request({
    url: "/caseManage/case/manage/selectWithProvincesOption",
    method: "get",
  });
}
//产品类型下拉框
export function getProductTypes() {
  return request({
    url: "/caseManage/asset/product/selectWithProductOption",
    method: "get",
  });
}

//委案机构下拉框

export function getTeam() {
  return request({
    url: "/caseManage/team/selectWithAgencyOption",
    method: "get",
  });
}

//户籍地下拉
export function getCensusRegisters() {
  return request({
    url: "/caseManage/case/start/getCensusRegisters",
    method: "get",
  });
}

//标签下拉
export function getLabels() {
  return request({
    url: "/caseManage/case/start/getLabels",
    method: "get",
  });
}

//案件管理库列表
export function caseManageList(query) {
  return request({
    url: "/caseManage/case/manage/list",
    method: "post",
    data: query,
  });
}

//案件操作搜索结果全选
export function queryAllid(query) {
  return request({
    url: "/caseManage/case/manage/queryAllId",
    method: "post",
    data: query,
  });
}
//案件操作搜索结果全选 -- 恢复案件
export function queryAllIdRestore(query) {
  return request({
    url: "/caseManage/case/manage/queryAllIdRestore",
    method: "post",
    data: query,
  });
}

//回收案件
export function reclaimCase(data) {
  return request({
    url: '/caseManage/case/manage/reclaimCase',
    method: 'post',
    data: data
  })
}

//退案
export function sendBackCase(data) {
  return request({
    url: '/caseManage/case/manage/sendBackCase',
    method: 'post',
    data: data
  })
}

//留案
export function stayCase(data) {
  return request({
    url: '/caseManage/case/manage/stayCase',
    method: 'post',
    data: data
  })
}

//停催案件
export function stopUrging(data) {
  return request({
    url: '/caseManage/case/manage/stopUrging',
    method: 'post',
    data: data
  })
}

//恢复案件
export function recoverCase(data) {
  return request({
    url: '/caseManage/case/manage/recoverCase',
    method: 'post',
    data: data
  })
}

//标签案件
export function setCaseLabel(data) {
  return request({
    url: '/caseManage/case/manage/setCaseLabel',
    method: 'post',
    data: data
  })
}

//案件统计
export function getCaseCount(query) {
  return request({
    url: "/caseManage/case/manage/caseCount",
    method: "post",
    data: query,
  });
}

//获取导出案件表头字段
export function getExportCaseHeaders() {
  return request({
    url: "/caseManage/case/manage/getExportCaseHeaders",
    method: "get",
  });
}

/** 第三方案件（阿里推送）导出表头 */
export function getExportThirdPartyCaseHeaders() {
  return request({
    url: "/caseManage/case/manage/getExportThirdPartyCaseHeaders",
    method: "get",
  });
}

//获取导出催记表头字段
export function getExportUrgeRecordHeaders() {
  return request({
    url: "/caseManage/case/manage/getExportUrgeRecordHeaders",
    method: "get",
  });
}

//获取导出案件批次下拉
export function getCaseBatchNumOption() {
  return request({
    url: "/caseManage/case/manage/getCaseBatchNumOption",
    method: "get",
  });
}

//发起工单
export function addworkorder(data) {
  return request({
    url: "/caseManage/case/workorder/add",
    method: "post",
    data: data,
  });
}

//渠道来源
export function getChannelSourceStates() {
  return request({
    url: "/caseManage/case/start/getChannelSourceStates",
    method: "get",
  });
}

//问题类型
export function getQuestionTypeStates() {
  return request({
    url: "/caseManage/case/start/getQuestionTypeStates",
    method: "get",
  });
}

//投诉等级
export function getComplaintLevelStates() {
  return request({
    url: "/caseManage/case/start/getComplaintLevelStates",
    method: "get",
  });
}

//案件分配历史
export function getHistory(query) {
  return request({
    url: "/caseManage/case/history/list",
    method: "get",
    params: query,
  });
}

//预览分案
export function previewAllocationResults(data) {
  return request({
    url: "/caseManage/case/manage/previewAllocationResults",
    method: "post",
    data: data,
  });
}

//模板分案
export function templateAllocation(data) {
  return request({
    url: "/caseManage/case/manage/templateAllocation",
    method: "post",
    data: data,
  });
}

//查询异步进度
export function scheduleAllocation(query) {
  return request({
    url: '/caseManage/case/manage/scheduleAllocation',
    method: 'get',
    params: query
  })
}
//快速分案搜索结果-共债
export function getAllocatJointDebtApi(query) {
  return request({
    url: '/caseManage/case/manage/getFastAllocationQueryJointDebt',
    method: 'get',
    params: query
  })
}

// 停催类型下拉
export function getStopType() {
  return request({
    url: '/caseManage/case/manage/getStopType',
    method: 'get'
  })
}

// 停催-模板提交
export function stopUrgingSubmit(data) {
  return request({
    url: '/caseManage/case/manage/stopUrgingSubmit',
    method: 'post',
    data: data
  })
}


// 恢复案件-模板提交提交
export function restoreCaseSubmit(data) {
  return request({
    url: '/caseManage/case/manage/restoreCaseSubmit',
    method: 'post',
    data: data
  })
}


// 查询减免原因
export const getReductionReasonApi = () => {
  return request({
    url: '/dispose/collection/selectReductionReason',
    method: 'get'
  })
}


//催收管理-申请分期-查询初始还款计划
export function initialRepaymentPlanApi(data) {
  return request({
    url: '/caseManage/case/manage/initialRepaymentPlan',
    method: 'post',
    data
  })
}

// 写入减免申请表并保存上传文件信息
export function insertReduction(data) {
  return request({
    url: '/caseManage/case/manage/insertReduction',
    method: 'post',
    data: data
  })
}

// 查询还款阶段枚举
export const getRepaymentStageEnumsApi = () => {
  return request({
    url: '/dispose/collection/selectRepaymentStageEnums',
    method: 'get'
  })
}

//获取还款渠道下拉
export function selectRepaymentSetup(query) {
  return request({
    url: '/dispose/collection/selectRepaymentSetup',
    method: 'get'
  })
}

// 写入回款申请表
export function insertPayment(data) {
  return request({
    url: '/caseManage/case/manage/insertPayment',
    method: 'post',
    data: data
  })
}

// 写入资料调取申请表
export function applyCaseData(data) {
  return request({
    url: '/caseManage/case/manage/insertRetrievalRecord',
    method: 'post',
    data: data
  })
}

// 回款金额提示
export function determineTheAmount(query) {
  return request({
    url: '/caseManage/case/manage/determineTheAmount',
    method: 'get',
    params: query
  })
}

export function getRegisterPayment(id) {
  return request({
    url: '/caseManage/case/manage/getRegisterPayment',
    method: 'get',
    params: { id: id }
  })
}

export function externalPushToAli(data) {
  return request({
    url: '/caseManage/case/manage/externalPushToAl',
    method: 'post',
    data: data
  })
}

/** 选中案件推送前预览（预计成功/失败数量及金额；若后端未部署该接口，前端可忽略错误并走本地统计回退） */
export function externalPushToAliPreview(data) {
  return request({
    url: '/caseManage/case/manage/externalPushToAl/preview',
    method: 'post',
    data: data
  })
}

/** 选中案件推送前校验 */
export function externalPushToAliSelectValidate(data) {
  return request({
    url: '/caseManage/externalPushAl/select/validate',
    method: 'post',
    data: data
  })
}

// 导入案件推送至阿里
export function externalPushToAliImport(data) {
  return request({
    url: '/caseManage/case/manage/externalPushToAlImport',
    method: 'post',
    data: data
  })
}

/** 导入推送-上传文件后数据校验（返回批次号与统计） */
export function externalPushToAliImportValidate(data) {
  return request({
    url: '/caseManage/case/manage/externalPushToAlImport/validate',
    method: 'post',
    data: data
  })
}

/** 导入推送-上传文件并校验（返回 taskId） */
export function externalPushToAliImportUpload(data) {
  return request({
    url: '/caseManage/externalPushAl/import/upload',
    method: 'post',
    data: data
  })
}

/** 导入推送-校验任务汇总（total / successCount / failCount 等） */
export function externalPushToAliImportSummary(params) {
  return request({
    url: '/caseManage/externalPushAl/import/summary',
    method: 'get',
    params: params
  })
}

/** 导入推送-校验失败明细分页 */
export function externalPushToAliImportValidateList(params) {
  return request({
    url: '/caseManage/case/manage/externalPushToAlImport/validateList',
    method: 'get',
    params: params
  })
}

/** 导入推送-校验失败明细分页（externalPushAl） */
export function externalPushToAliImportFailures(params) {
  return request({
    url: '/caseManage/externalPushAl/import/failures',
    method: 'get',
    params: params
  })
}

/** 导入推送-校验通过后提交生成推送任务 */
export function externalPushToAliImportCommit(data) {
  return request({
    url: '/caseManage/case/manage/externalPushToAlImport/commit',
    method: 'post',
    data: data
  })
}

/** 导入推送-确认推送（跳过失败数据） */
export function externalPushToAliImportConfirm(data) {
  return request({
    url: '/caseManage/externalPushAl/import/confirm',
    method: 'post',
    data: data
  })
}

// 选中案件从阿里撤回
export function externalRevokePushToAli(data) {
  return request({
    url: '/caseManage/case/manage/externalRevokePushToAl',
    method: 'post',
    data: data
  })
}

/** 选中案件撤回前校验 */
export function externalRecallAlSelectValidate(data) {
  return request({
    url: '/caseManage/externalRecallAl/select/validate',
    method: 'post',
    data: data
  })
}

/** @deprecated 使用 externalRecallAlSelectValidate */
export function externalRevokePushToAliSelectValidate(data) {
  return externalRecallAlSelectValidate(data)
}

// 导入案件从阿里撤回
export function externalRevokePushToAliImport(data) {
  return request({
    url: '/caseManage/case/manage/externalRevokePushToAlImport',
    method: 'post',
    data: data
  })
}

/** 导入撤回-上传文件并校验（返回 taskId） */
export function externalRecallAlImportUpload(data) {
  return request({
    url: '/caseManage/externalRecallAl/import/upload',
    method: 'post',
    data: data
  })
}

/** 导入撤回-校验任务汇总 */
export function externalRecallAlImportSummary(params) {
  return request({
    url: '/caseManage/externalRecallAl/import/summary',
    method: 'get',
    params: params
  })
}

/** 导入撤回-校验失败明细分页 */
export function externalRecallAlImportFailures(params) {
  return request({
    url: '/caseManage/externalRecallAl/import/failures',
    method: 'get',
    params: params
  })
}

/** 导入撤回-校验失败导出（POST，参数 taskId） */
export const externalRecallAlImportFailuresExportUrl =
  '/caseManage/externalRecallAl/import/failures/export'

/** 导入撤回-确认撤回（跳过失败数据） */
export function externalRecallAlImportConfirm(data) {
  return request({
    url: '/caseManage/externalRecallAl/import/confirm',
    method: 'post',
    data: data
  })
}

/** 导入撤回-上传文件后数据校验（旧接口，保留兼容） */
export function externalRevokePushToAliImportValidate(data) {
  return request({
    url: '/caseManage/case/manage/externalRevokePushToAlImport/validate',
    method: 'post',
    data: data
  })
}

/** 导入撤回-校验失败明细分页 */
export function externalRevokePushToAliImportValidateList(params) {
  return request({
    url: '/caseManage/case/manage/externalRevokePushToAlImport/validateList',
    method: 'get',
    params: params
  })
}

/** 导入撤回-校验通过后提交生成撤回任务 */
export function externalRevokePushToAliImportCommit(data) {
  return request({
    url: '/caseManage/case/manage/externalRevokePushToAlImport/commit',
    method: 'post',
    data: data
  })
}

export function selectExternalPushHistoryList(params) {
  return request({
    url: '/caseManage/external/selectExternalPushHistoryList',
    method: 'get',
    params: params
  })
}

export function selectExternalPlanList(params) {
  return request({
    url: '/caseManage/external/selectExternalPlanList',
    method: 'get',
    params: params
  })
}


// 导出失信执行人模板文件
export function exportDishonestTemplate() {
  return request({
    url: '/caseManage/dishonest/export',
    method: 'get',
    responseType: 'blob'
  })
}

// 获取失信执行人历史记录列表
export function getDishonestHistoryList(query) {
  return request({
    url: '/caseManage/dishonest/selectList',
    method: 'get',
    params: query
  })
}

// 上传失信执行人文件
export function uploadDishonestFile(data) {
  return request({
    url: '/caseManage/dishonest/upload',
    method: 'post',
    data: data
  })
}


//放入预分案池
export function addPool(data) {
  return request({
    url: '/caseManage/allocation/addPool',
    method: 'get',
    params: data
  })
}

//更新案件
export function updateCase(data) {
  return request({
    url: '/caseManage/allocation/updatePool',
    method: 'post',
    data: data
  })
}

//导入模板预分案
export function importPreAllocation(data) {
  return request({
    url: '/caseManage/preAllocation/importPreAllocation',
    method: 'post',
    data: data
  })
}

//下载模板
export function downloadExport() {
  return request({
    url: '/caseManage/allocation/export',
    method: 'post',
    responseType: 'blob',
  })
}

//查询案件池剔除列表
export function queryRuleList(query) {
  return request({
    url: '/caseManage/casePoolExcludeRule/list',method: 'get',
    params: query
  })
}
// 历史持案
export function getHistoryCaseHoldList(query) {
  return request({
    url: '/caseManage/getHistoryCaseHoldList',
    method: 'get',
    params: query
  })
}

//添加剔除规则
export function addRule(data) {
  return request({
    url: '/caseManage/casePoolExcludeRule/add',
    method: 'post',
    data: data
  })
}

//更新案件池剔除规则
export function updateRule(data) {
  return request({
    url: '/caseManage/casePoolExcludeRule/update',
    method: 'post',
    data: data
  })
}

//删除案件池剔除规则
export function deleteRule(ruleId) {
  return request({
    url: `/caseManage/casePoolExcludeRule/delete/${ruleId}`,
    method: 'post',
  })
}

//开启、关闭剔除规则
export function openOrCloseRule(data) {
  return request({
    url: '/caseManage/casePoolExcludeRule/enable',
    method: 'post',
    data: data
  })
}

//查询剔除规则详情
export function queryRuleDetail(ruleId) {
  return request({
    url: `/caseManage/casePoolExcludeRule/getInfo/${ruleId}`,
    method: 'get',
  })
}

//获取省份筛选
export function getCityOptions() {
  return request({
    url: '/caseManage/allocation/getCityOptions',
    method: 'get'
  })
}
