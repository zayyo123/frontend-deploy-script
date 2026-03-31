import request from "@/utils/request";

// 获取团队退出管理列表
export function getTeamExitManage(params) {
  return request({
    url: "/dispose/teamExitManage/getTeamExitManage",
    method: "get",
    params,
  });
}

// 根据 ID 获取团队退出管理详情
export function getTeamExitManageById(params) {
  return request({
    url: "/dispose/teamExitManage/getTeamExitManageById",
    method: "get",
    params,
  });
}

// 添加机构退出管理
export function addTeamExitManage(data) {
  return request({
    url: "/dispose/teamExitManage/addTeamExitManage",
    method: "post",
    data,
  });
}

// 更新团队退出管理
export function updateTeamExitManage(data) {
  return request({
    url: "/dispose/teamExitManage/updateTeamExitManage",
    method: "post",
    data,
  });
}
