import request from "@/utils/request";
import { tansParams } from "@/utils/ruoyi";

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

// 查询公共档案详情（线上出借列表）
export function selectLawsuitArchiveWithDetail(query) {
  return request({
    url: "/caseManage/lawsuitArchive/selectWithDetail",
    method: "get",
    params: query,
  });
}

// 导入/更新公共档案 Excel（表单传参）
export function importLawsuitArchiveExcel(data) {
  return request({
    url: "/caseManage/lawsuitArchive/importExcel",
    method: "post",
    data,
    transformRequest: [(params) => tansParams(params)],
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
}
