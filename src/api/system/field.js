import request from '@/utils/request'

// 查询字段配置列表
export function getFieldList(query) {
    return request({
        url: '/caseManage/dispose/field/selectList',
        method: 'get',
        params: query
    })
}

// 新增阶段配置
export function addField(data) {
    return request({
        url: '/caseManage/dispose/field/add',
        method: 'post',
        data: data
    })
}

// 编辑阶段配置
export function editField(data) {
    return request({
        url: '/caseManage/dispose/field/edit',
        method: 'post',
        data: data
    })
}

// 删除阶段配置
export function removeField(data) {
    return request({
        url: `/caseManage/dispose/field/remove`,
        method: 'post',
        data: data
    })
}

// 获取分类选项
export function getDisposeWays(query) {
    return request({
        url: '/caseManage/dispose/field/getDisposeWay',
        method: 'get',
        params: query
    })
}

// 获取字段类型
export function getFieldType(query) {
    return request({
        url: '/caseManage/dispose/field/getFieldType',
        method: 'get',
        params: query
    })
}

// 获取详情
export function getDetailInfo(query) {
    return request({
        url: '/caseManage/dispose/field/info',
        method: 'get',
        params: query
    })
}



