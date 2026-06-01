import request from "@/utils/request";

// 查询原告列表
export function selectPlaintiffList(query) {
  return request({
    url: "/caseManage/plaintiff/selectList",
    method: "get",
    params: query,
  });
}

// 添加原告
export function addPlaintiff(data) {
  return request({
    url: "/caseManage/plaintiff/add",
    method: "put",
    data,
  });
}

// 删除原告
export function removePlaintiff(id) {
  return request({
    url: "/caseManage/plaintiff/remove",
    method: "delete",
    params: { id },
  });
}

// 查询原告详情
export function selectPlaintiffDetail(id) {
  return request({
    url: "/caseManage/plaintiff/selectWithDetail",
    method: "get",
    params: { id },
  });
}

// 编辑原告
export function editPlaintiff(data) {
  return request({
    url: "/caseManage/plaintiff/edit",
    method: "post",
    data,
  });
}
