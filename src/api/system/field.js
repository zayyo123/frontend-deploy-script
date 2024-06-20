import request from '@/utils/request'

// 查询字段配置列表
export function getFieldList(query) {
    return request({
        url: '/system/dict/type/getFieldList',
        method: 'get',
        params: query
    })
}

// 新增阶段配置
export function addField(data) {
    return request({
        url: '/system/dict/type/addField',
        method: 'post',
        data: data
    })
}

// 编辑阶段配置
export function editField(data) {
    return request({
        url: '/system/dict/type/editField',
        method: 'post',
        data: data
    })
}

// 删除阶段配置
export function removeField(data) {
    return request({
        url: `/system/dict/type/delet/${data.id}`,
        method: 'DELETE',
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



