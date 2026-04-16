import request from "@/utils/request";

//预分案池列表
export function getAllocationList(query) {
    return request({
        url: '/caseManage/allocation/list',
        method: 'post',
        data: query
    });
}

//案件预分配池统计数量
export function getAllocationCount(query) {
    return request({
        url: '/caseManage/allocation/count',
        method: 'post',
        data: query
    });
}

//预分案按钮页面获取
export function previewAllocation(query) {
    return request({
        url: '/caseManage/allocation/assignedMoney',
        method: 'post',
        data: query
    });
}

//预分案按钮页面下一步预览
export function previewAllocationResults(data) {
    return request({
        url: '/caseManage/allocation/previewAllocationResults',
        method: 'post',
        data
    });
}

//判断批次号，机构，退案时间，目标金额是否与历史一致
export function checkPreAllocationSuccess(data) {
    return request({
        url: '/caseManage/taskBatch/batchIsItTheSame',
        method: 'post',
        data
    });
}

// 分案前校验诉讼配置关联
export function checkAllocationLitigationConfig(data) {
    return request({
        // TODO: 若后端接口路径变更，请同步更新这里
        url: '/caseManage/allocation/checkLitigationConfig',
        method: 'post',
        data
    });
}
//提交预分案

export function submitAllocation(data) {
    return request({
        url: '/caseManage/allocation/preDivisionCase',
        method: 'post',
        data
    });
}

//模板解除锁定
export function importUnlock(data) {
    return request({
        url: '/caseManage/preAllocation/importUnlock',
        method: 'post',
        data

    })
}

//手动解除锁定
export function unlock(data) {
    return request({
        url: '/caseManage/preAllocation/unlock',
        method: 'post',
        data
    })
}

//锁定预分案池数量展示
export function lockCount(data) {
    return request({
        url: '/caseManage/preAllocation/lockCasePoolNum',
        method: 'post',
        data
    })
}

//锁定
export function lock(data) {
    return request({
        url: '/caseManage/preAllocation/lockCasePool',
        method: 'post',
        data
    })
}


//模板锁定
export function importLock(data) {
    return request({
        url: '/caseManage/preAllocation/importLockCasePool',
        method: 'post',
        data
    })
}

//下载模板--一个字段
export function downloadTemplate() {
    return request({
        url: '/caseManage/allocation/export',
        method: 'post',
        responseType: 'blob',
    })
}

//下载预分案模板--三个字段
export function downloadTemplateThreeFields() {
    return request({
        url: '/caseManage/preAllocation/export',
        method: 'post',
        responseType: 'blob',
    })
}

//提交预分案模板导入
export function submitPreAllocation(data) {
    return request({
        url: '/caseManage/preAllocation/templatePreAssignment',
        method: 'post',
        data
    })
}

//移出预分案
export function removeCasePool(data) {
    return request({
        url: '/caseManage/preAllocation/removeCasePool',
        method: 'post',
        data
    })
}

//模板移出预分案
export function importRemoveCasePool(data) {
    return request({
        url: '/caseManage/preAllocation/importRemoveCasePool',
        method: 'post',
        data
    })
}

//获取导出预分案表头
export function getExportCaseHeaders() {
    return request({
        url: '/caseManage/allocation/getExportCaseHeaders',
        method: 'get'
    })
}

//导出预分案池案件
export function exportCase(data) {
    return request({
        url: '/caseManage/allocation/exportCase',
        method: 'post',
        data
    })
}