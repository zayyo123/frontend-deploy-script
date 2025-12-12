import request from '@/utils/request'

//类型设置-列表
export function getClassifyList(query) {
    return request({
        url: '/sign/document/manage-template/selectWithClassifyList',
        method: 'get',
        params: query
    })
}

//类型设置-选项
export function getClassifyOption(query) {
    return request({
        url: '/sign/document/template/classify/getOptions',
        method: 'get',
        params: query
    })
}

//类型设置-新增
export function addClassify(data) {
    return request({
        url: '/sign/document/manage-template/addWithClassify',
        method: 'post',
        data: data
    })
}

//类型设置-编辑
export function editClassify(data) {
    return request({
        url: '/sign/document/manage-template/editWithClassify',
        method: 'post',
        data: data
    })
}

//类型设置-状态编辑
export function editStatus(data) {
    return request({
        url: '/sign/document/manage-template/editWithStatus',
        method: 'post',
        data: data
    })
}

//参数设置-列表
export function getVariableList(query) {
    return request({
        url: '/sign/document/manage-template/selectWithVariableList',
        method: 'get',
        params: query
    })
}

//参数设置-新增
export function addVariable(data) {
    return request({
        url: '/sign/document/manage-template/addWithVariable',
        method: 'post',
        data: data
    })
}

//参数设置-编辑
export function editVariable(data) {
    return request({
        url: '/sign/document/manage-template/variable/edit',
        method: 'put',
        data: data
    })
}

//参数设置-状态编辑
export function editVariableStatus(data) {
    return request({
        url: '/sign/document/template/variable/editStatus',
        method: 'post',
        data: data
    })
}

//参数设置-删除
export function removeVariable(id) {
    return request({
        url: `/sign/document/manage-template/removeWithVariable/${id}`,
        method: 'delete'
    })
}
