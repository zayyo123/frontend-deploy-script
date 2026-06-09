import request from '@/utils/request'

//查询资产包分配结构列表
export function packageStructureList(params) {
    return request({
        url: '/caseManage/assetPackageStructure/list',
        method: 'get',
        params
    })
}

//编辑分配结构回显数据
export function editPkgStructureDetail(params) {
    return request({
        url: '/caseManage/assetPackageStructure/config',
        method: 'get',
        params
    })
}

//保存资产包分配结构配置。
export function savePkgStructureDetail(data) {
    return request({
        url: '/caseManage/assetPackageStructure/config/save',
        method: 'post',
        data: data
    })
}

// 查询资方指定分配属性已分配月份，供费用单月分配的月份选择器置灰使用。
export function allocatedMonths(data) {
    return request({
        url: '/caseManage/assetPackageStructure/allocatedMonths',
        method: 'post',
        data
    })
}

//查询资产包分配类别下拉数据
export function selectPkgStructureCategory(params) {
    return request({
        url: '/caseManage/assetPackageStructure/category/list',
        method: 'get',
        params
    })
}
