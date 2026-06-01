import request from "@/utils/request";

// 查询诉讼案件列表
export function selectLawsuitCaseList(query) {
  return request({
    url: "/caseManage/lawsuitCase/selectList",
    method: "get",
    params: query,
  });
}

// 根据案件ID获取嵌套跳转链接
export function getWithNestedUrl(caseId) {
  return request({
    url: "/caseManage/lawsuitCase/getWithNestedUrl",
    method: "get",
    params: { caseId },
  });
}
