import request from "@/utils/request";

// 查询项目信息列表
export function selectProjectInfoList(query) {
  return request({
    url: "/caseManage/projectInfo/selectList",
    method: "get",
    params: query,
  });
}

// 删除项目信息
export function removeProjectInfo(id) {
  return request({
    url: "/caseManage/projectInfo/remove",
    method: "delete",
    params: { id },
  });
}

// 添加项目信息
export function addProjectInfo(data) {
  return request({
    url: "/caseManage/projectInfo/add",
    method: "put",
    data,
  });
}

// 编辑项目信息
export function editProjectInfo(data) {
  return request({
    url: "/caseManage/projectInfo/edit",
    method: "post",
    data,
  });
}
