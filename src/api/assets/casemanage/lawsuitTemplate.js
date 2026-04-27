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

