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

//查询指定资产包详情数据列表
export function investmentDataDetail(assetManageId) {
    return request({
        url: `/caseManage/assetPackageStructure/month/detail/${assetManageId}`,
        method: 'get',
    })
}

//详情页面手动更新数据，传递对应assetManageId
export function investmentDataDetailUpdate(assetManageId) {
    return request({
        url: `/caseManage/assetPackageStructure/month/generate/${assetManageId}`,
        method: 'get',
    })
}

//查询调账记录
export function offsetList() {
    return request({
        url: '/caseManage/financial/bill/offset/list',
        method: 'get',
    })
}

//修改月度数据
export function editInvestmentData(data){
    return request({
        url: '/caseManage/assetPackageStructure/month/update',
        method: 'post',
        data
    })
}

//发生月度数据
export function sendInvestmentData(data){
    return request({
        url: `/caseManage/assetPackageStructure/month/send/${id}`,
        method: 'post',
        data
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