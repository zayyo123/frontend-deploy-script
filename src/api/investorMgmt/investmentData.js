import request from '@/utils/request'

//资产包投资数据列表
export function investmentDataList(params) {
    return request({
        url: '/caseManage/assetPackageStructure/month/list',
        method: 'get',
        params
    })
}

//资产包投资数据页面手动更新数据
export function investmentDataUpdate() {
    return request({
        url: '/caseManage/assetPackageStructure/month/generate',
        method: 'get',
    })
}

//查询指定资产包详情数据列表s
export function investmentDataDetail(assetManageId,params) {
    return request({
        url: `/caseManage/assetPackageStructure/month/detail/${assetManageId}`,
        method: 'get',
        params
    })
}
// export function investmentDataDetail(params) {
//     return request({
//         url: `/caseManage/assetPackageStructure/month/detail`,
//         method: 'get',
//         params
//     })
// }

//详情页面手动更新数据，传递对应assetManageId
export function investmentDataDetailUpdate(params) {
    return request({
        url: `/caseManage/assetPackageStructure/month/generate`,
        method: 'get',
        params
    })
}

//查询调账记录
export function offsetList(params) {
    return request({
        url: `/caseManage/financial/bill/offset/list`,
        method: 'get',
        params
    })
}

//资产包月度-交易流水分页（monthId：月度数据主键）
export function transactionFlowList(monthId, params) {
    return request({
        url: `/caseManage/assetPackageStructure/transaction/list/${monthId}`,
        method: 'get',
        params
    })
}

//修改月度数据回显
export function editInvestmentData(id){
    return request({
        url: `/caseManage/assetPackageStructure/month/info/${id}`,
        method: 'get',
    })
}

//修改月度数据
export function editInvestment(data){
    return request({
        url: '/caseManage/assetPackageStructure/month/update',
        method: 'post',
        data
    })
}

//发生月度数据
export function sendInvestmentData(id){
    return request({
        url: `/caseManage/assetPackageStructure/month/send/${id}`,
        method: 'post',
    })
}

//查询月度数据人工调整记录
// export function selectInvestmentData(data){
//     return request({
//         url: `/caseManage/assetPackageStructure/month/logs/${monthId}`,
//         method: 'post',
//         data
//     })
// }