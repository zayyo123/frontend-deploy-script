import request from "@/utils/request";

// 模板修改审批（调诉通）- 列表
export function templateModifyTsList(data) {
  return request({
    url: "/caseManage/approve/template/modification/list",
    method: "post",
    data,
  });
}

// 模板修改审批（调诉通）- 通过
export function templateModifyTsPass(data) {
  return request({
    url: "/caseManage/approve/template/modification/pass",
    method: "post",
    data,
  });
}

// 模板修改审批（调诉通）- 拒绝
export function templateModifyTsReject(data) {
  return request({
    url: "/caseManage/approve/template/modification/notPass",
    method: "post",
    data,
  });
}

// 模板修改审批（调诉通）- 审批状态流程
export function templateModifyTsProce(query) {
  return request({
    url: "/caseManage/approve/template/modification/proce",
    method: "get",
    params: query,
  });
}

// 模板修改审批（调诉通）- 查看详情
export function templateModifyTsDetail(query) {
  return request({
    url: "/caseManage/approve/template/modification/detail",
    method: "get",
    params: query,
  });
}

// 模板修改审批（调诉通）- 文书类型选项
export function templateModifyTsDocumentType() {
  return request({
    url: "/caseManage/approve/template/modification/documentType",
    method: "get",
  });
}

