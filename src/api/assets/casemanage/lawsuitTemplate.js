import request from "@/utils/request";

// 查询诉讼模板列表
export function selectLawsuitTemplateList(query) {
  return request({
    url: "/caseManage/lawsuitTemplate/selectList",
    method: "get",
    params: query,
  });
}

// 编辑诉讼模板
export function editLawsuitTemplate(data) {
  return request({
    url: "/caseManage/lawsuitTemplate/edit",
    method: "post",
    data,
  });
}

// 推送诉讼模板
export function pushLawsuitTemplate(id) {
  return request({
    url: "/caseManage/lawsuitTemplate/pushTst",
    method: "post",
    params: { id },
  });
}

// 查询资产批次号筛选下拉（接口待后端确认）
export function selectLawsuitTemplateBatchNumOptions(query) {
  return request({
    // TODO: 后端接口确认后替换该地址
    url: "/caseManage/lawsuitTemplate/selectBatchNumOptions",
    method: "get",
    params: query,
  });
}

// 查询资产包名称筛选下拉（接口待后端确认）
export function selectLawsuitTemplatePackageNameOptions(query) {
  return request({
    // TODO: 后端接口确认后替换该地址
    url: "/caseManage/lawsuitTemplate/selectPackageNameOptions",
    method: "get",
    params: query,
  });
}
