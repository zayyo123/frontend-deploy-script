import request from "@/utils/request";

// 查询诉讼档案列表
export function selectLawsuitArchiveList(query) {
  return request({
    url: "/caseManage/lawsuitArchive/selectList",
    method: "get",
    params: query,
  });
}

// 新增诉讼档案
export function addLawsuitArchive(data) {
  return request({
    url: "/caseManage/lawsuitArchive/add",
    method: "put",
    data,
  });
}

// 编辑诉讼档案
export function editLawsuitArchive(data) {
  return request({
    url: "/caseManage/lawsuitArchive/edit",
    method: "post",
    data,
  });
}

// 删除诉讼档案
export function removeLawsuitArchive(id) {
  return request({
    url: "/caseManage/lawsuitArchive/remove",
    method: "delete",
    params: { id },
  });
}

