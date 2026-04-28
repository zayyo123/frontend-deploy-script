import request from '@/utils/request'

//查询资产包分配结构列表
export function packageStructureList(data) {
    return request({
        url: '/caseManage/assetPackageStructure/list',
        method: 'post',
        data: data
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

//查询资产包分配类别下拉数据
export function selectPkgStructureCategory(params) {
    return request({
        url: '/caseManage/assetPackageStructure/category/list',
        method: 'get',
        params
    })
}
