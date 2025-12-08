import request from '@/utils/request'

/*//获取列表
export function getAccountList(query) {
    return request({
        url: '/caseManage/financial/account/list',
        method: 'get',
        params: query
    })
}

//添加账户
export function addAccount(data) {
    return request({
        url: '/caseManage/financial/account/insert',
        method: 'post',
        data: data
    })
}*/

// 获取投资人管理列表
export function gitInvestorList(query) {
    return request({
        url: '/system/user/selectListByInvestor',
        method: 'get',
        params: query
    })
}
// 获取投资人管理列表
export function selectAllInfo(query) {
    return request({
        url: '/caseManage/investorConfig/selectAllInfo',
        method: 'get',
        params: query
    })
}

// 根据id获取资产包
export function getInvestorConfig(query) {
    return request({
        url: '/caseManage/investorConfig/info',
        method: 'get',
        params: query
    })
}

//获取资产包
export function gitManageList(query) {
    return request({
        url: '/caseManage/asset/manage/list',
        method: 'get',
        params: query
    })
}

// 绑定资产包
export function updateInvestorConfig(data) {
    return request({
        url: '/caseManage/investorConfig/update',
        method: 'post',
        data: data
    })
}

// 新增投资人配置
export function addInvestorConfig(data) {
    return request({
        url: '/caseManage/investorConfig/add',
        method: 'post',
        data: data
    })
}

// 根据id查询
export function getAssetBatchNumsByIdApi(query) {
    return request({
        url: '/caseManage/investorConfig/selectAssetBatchNums',
        method: 'get',
        params: query
    })
}

// 根据资产回款日报表接口查询资产包批次及名称
export function selectBatchNumPackage(query) {
    return request({
        url: '/caseManage/assetRepaymentDaily/selectBatchNumPackage',
        method: 'get',
        params: query
    })
}