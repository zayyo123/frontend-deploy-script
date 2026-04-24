import request from "@/utils/request";

// 查询诉讼案件列表
export function selectLawsuitCaseList(query) {
  return request({
    url: "/caseManage/lawsuitCase/selectList",
    method: "get",
    params: query,
  });
}
