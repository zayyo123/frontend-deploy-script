import request from '@/utils/request'

//获取列表
export function getInvestmentCostListApi(query) {
    return request({
        url: '/caseManage/costSetting/list',
        method: 'get',
        params: query
    })
}

//根据id查询投资费用
export function getInvestmentCostByIdApi(query) {
    return request({
        url: '/caseManage/costSetting/selectListById',
        method: 'get',
        params: query
    })
}

//更新投资费用
export function updateInvestmentCostApi(data) {
    return request({
        url: '/caseManage/costSetting/update',
        method: 'post',
        data
    })
}

//新增投资费用
export function addInvestmentCostApi(data) {
    return request({
        url: '/caseManage/costSetting/insert',
        method: 'post',
        data
    })
}