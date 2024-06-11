import request from '@/utils/request'

//查询决策规则列表
export function getSelectRule(query) {
    return request({
        url: '/caseManage/decision/rule/selectList',
        method: 'get',
        params: query
    })
}

//查询统一查询下拉框
export function selectWithRule(query) {
    return request({
        url: '/caseManage/decision/rule/selectWithRule',
        method: 'get',
        params: query
    })
}


//获取规则详情列表
export function selectListWithRuleDetail(query) {
    return request({
        url: '/caseManage/decision/rule/selectListWithRuleDetail',
        method: 'get',
        params: query
    })
}

//查询规则修改历史记录

export function selectInfoWithLog(query) {
    return request({
        url: '/caseManage/decision/rule/selectInfoWithLog',
        method: 'get',
        params: query
    })
}

//新增决策规则
export function addRule(data) {
    return request({
        url: '/caseManage/decision/rule/add',
        method: 'post',
        data: data
    })
}

//编辑决策规则
export function editRule(data) {
    return request({
        url: '/caseManage/decision/rule/edit',
        method: 'post',
        data: data
    })
}

//删除决策规则
export function removeRule(data) {
    return request({
        url: '/caseManage/decision/rule/remove',
        method: 'post',
        params: data
    })
}

//编辑决策规则状态
export function editWithStatus(data) {
    return request({
        url: '/caseManage/decision/rule/editWithStatus',
        method: 'post',
        data: data
    })
}

//查询决策规则列表
export function selectNodeList(query) {
    return request({
        url: '/caseManage/decision/node/selectList',
        method: 'get',
        params: query
    })
}

//新增分案节点
export function addNode(data) {
    return request({
        url: '/caseManage/decision/node/add',
        method: 'post',
        data: data
    })
}

//编辑分案节点
export function editNode(data) {
    return request({
        url: 'caseManage/decision/node/edit',
        method: 'post',
        data: data
    })
}

//删除决策规则
export function removeNode(data) {
    return request({
        url: '/caseManage/decision/node/delete',
        method: 'post',
        data: data
    })
}

//编辑分案节点状态
export function editNodeStatus(data) {
    return request({
        url: '/caseManage/decision/node/editStatus',
        method: 'post',
        data: data
    })
}

//分案节点-修改记录
export function selectListWithLog(query) {
    return request({
        url: '/caseManage/decision/node/selectListWithLog',
        method: 'get',
        params: query
    })
}

//获取团队接案规则
export function getTeamAcceptRule(query) {
    return request({
        url: '/caseManage/team/acceptRule/getTeamAcceptRule',
        method: 'get',
        params: query
    })
}

//获取节点详情
export function selectListWithNodeDetail(query) {
    return request({
        url: '/caseManage/decision/node/info',
        method: 'get',
        params: query
    })
}

