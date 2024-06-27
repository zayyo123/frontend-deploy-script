import request from '@/utils/request'

// 查询字段配置列表
export function getStageList(query) {
    return request({
        url: '/caseManage/dispose/stageConfig/selectList',
        method: 'get',
        params: query
    })
}

// 新增阶段配置
export function addStage(data) {
    return request({
        url: '/caseManage/stage/config/add',
        method: 'post',
        data: data
    })
}

// 编辑阶段配置
export function editStage(data) {
    return request({
        url: '/caseManage/stage/config/edit',
        method: 'post',
        data: data
    })
}

// 删除阶段配置
export function removeStage(data) {
    return request({
        url: '/caseManage/stage/config/remove',
        method: 'post',
        data: data
    })
}

// 排序阶段配置
export function sortStage(data) {
    return request({
        url: '/caseManage/stage/config/sort',
        method: 'post',
        data: data
    })
}

// 排序阶配置表单配置
export function sortStageForm(data) {
    return request({
        url: '/caseManage/stage/config/setSort',
        method: 'post',
        data: data
    })
}


// 获取字段类型配置
export function getFieldTypes(query) {
    return request({
        url: '/stage/config/getFieldTypes',
        method: 'get',
        params: query
    })
}

// 设置表单

// 查询字段配置列表
export function getFieldList(query) {
    return request({
        url: '/caseManage/stage/field/listAllByStageId',
        method: 'get',
        params: query
    })
}

export function selectListWithStageId(query) {
    return request({
        url: '/caseManage/dispose/stageField/selectListWithStageId',
        method: 'get',
        params: query
    })
}

// 新增阶段配置
export function addField(data) {
    return request({
        url: '/caseManage/dispose/stageField/add',
        method: 'post',
        data: data
    })
}

// 编辑阶段配置
export function editField(data) {
    return request({
        url: '/caseManage/dispose/stageField/edit',
        method: 'post',
        data: data
    })
}

// 删除阶段配置
export function removeField(data) {
    return request({
        url: '/caseManage/dispose/stageField/remove',
        method: 'post',
        data: data
    })
}

// 获取处置方式分类
export function getDisposeWays(query) {
    return request({
        url: '/caseManage/stage/field/getDisposeWays',
        method: 'get',
        params: query
    })
}

// 获取字段名称配置
export function getFieldName(query) {
    return request({
        url: '/caseManage/dispose/field/getFieldOption',
        method: 'get',
        params: query
    })
}






