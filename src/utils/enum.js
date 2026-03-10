// 排序字段
export const orderEnum = { ascending: 1, descending: 2, }

// 案件状态
export const caseStatusEnum = { 0: '未分配', 1: '已分配', 2: '停催', 3: '留案', 4: '退案', 5: '回收案件', 6: '案件结清' }

// 通话状态
export const callStatusEnum = { 0: '已接通', 1: '未接通', }

// 短信发送状态
export const sendStatusEnum = { 0: '已发送', 1: '发送失败', 2: '未发送', 3: '发送中' }

// 执行时间
export const executionTimeEnum = { 0: '每天执行', 1: '周一至周五执行' }

// 分配模式
export const allocatWayEnum = { 0: '快速分案', 1: '规则分案', 2: '共债分案', 3: '模板分案',4:'预分案' }

// 处理状态模式
export const approveStatusEnum = { 0: '通过', 1: '不通过', 4: '已退案关闭' }

// 物流状态
export const logisticsStatusEnum = { 0: '待邮寄', 1: '已邮寄', 2: '已签收', 4: '已拒收' }

// 呼叫类型
export const callOutEnum = { callOutManual: '呼出', clickCallOut: '呼出', outbound: '呼出', inbound: '呼入' }

// 处理状态
export const approveStateEnum = { "-2": "--", "-1": "待处理", 0: "已通过", 1: "未通过", 4: "撤销" }

// 还款阶段
export const repaymentStageEnum = { 0: '催收调解回款', 1: '诉讼回款', 2: '仲裁回款' }

// 处理状态
export const handleStateEnum = { null: '待处理', 0: "已同意", 1: "未同意", 2: '待处理', 4: "已退案关闭", 999: '系统已通过', 8: '已失效' }

// 处理状态
export const handleStutasNewEnum = { null: '待处理', 0: "已同意", 1: "未同意", 2: '待处理', 4: "已退案关闭", 999: '系统已通过', 8: '已失效' }

// 导入类型
export const importTypeEnum = { 1: '导入资料', 14: '结清证明' }

// 导入状态
export const importStateEnum = { 0: "导入中", 1: "导入成功", 2: "导入失败", 3: "部分成功", 4: "导入错误", }

// 分期方式
export const stageWayEnum = { 0: '等额分期', 1: '其他分期方式', }

// 工作状态
export const workStateEnum = { 0: '在职', 1: '离职', }

// 是否
export const isNoEnum = { 0: '否', 1: '是' }

// 禁用/启用
export const switchStatusEnum = { 0: '启用', 1: '禁用' }

// 质检状态
export const qualityStatusEnum = { 0: "未质检", 1: "已质检", 2: "已复检", }

// 录音类型
export const recordingTypeEnum = { 0: "沟通", 1: "客服", }

// 复检状态
export const recheckEnum = { 1: "正常", 2: "风险", }

// 减免方案
export const reductionWayEnum = { 0: '减免后一次性结清', 1: '减免后分期还款' }
// 坐席类型
export const seatTypeEnum = { 1: "普通坐席", 2: "预测式外呼坐席", }

// 合作状态
export const cooperationStatusEnum = { 0: "合作中", 1: "合作暂停", 2: "合作关闭", }

// 发函审核状态（默认配置）
export const sendLetterStatus1Enum = {
    0: { label: '生成中', type: 'warning' },
    1: { label: '生成失败', type: 'danger' },
    2: { label: '待初审', type: 'info' },
    3: { label: '初审通过', type: 'success' },
    4: { label: '初审不通过', type: 'danger' },
    5: { label: '待终审', type: 'info' },
    6: { label: '终审通过', type: 'success' },
    7: { label: '终审不通过', type: 'danger' },
    8: { label: '待签章', type: 'warning' },
    9: { label: '部分已签章', type: 'warning' },
    10: { label: '签章不通过', type: 'danger' },
    11: { label: '已签章', type: 'success' },
    12: { label: '初审部分通过', type: 'warning' },
    13: { label: '终审部分通过', type: 'warning' },
}

// 发函审核状态
export const sendLetterStatus2Enum = { 0: "通过", 1: "不通过", 2: "待处理", }

// 发函审核状态
export const sendLetterStatus3Enum = { 0: "待审核", 1: "审核中", 2: "已审核", 3: "不通过", }

// 发函审核状态
export const sendLetterStatushandleEnum = { 0: '待审核', 1: '审核中', 2: '业务系统已审批完', 3: '已驳回', 5: '已结束' }

// 用印类型
export const SIGN_TYPE_MAP = { 0: '无需用印', 1: '公章', 2: '法人章', 3: '公章+法人章' }
export const SIGN_TYPE_OPTIONS = Object.entries(SIGN_TYPE_MAP).map(([value, label]) => ({ label, value: Number(value) }))
//申请状态
export const approveEnum = { 0: "待审核", 1: "审核中", 2: "已通过", 3: "未通过", 4: "已撤销", 5: "已作废", }

//审核状态
export const examineStateEnum = { 0: "waitingForApproval", 1: "approvin", 2: "approved", 3: "notApproved", 4: "revoked" }

// 立项类型
export const erectNapeEnum = { 0: '项目立项', 1: '尽调方案', 2: '尽调实施', 3: '资产估值', 4: '初步评估', 5: '处置预案', 6: '尽调报告', }

export const handleStutasEnum = { 0: "已同意", 1: "未同意", 2: "待处理", 3: "已完成", 4: "已撤销", 5: "已退案关闭", 6: '已失效' }
