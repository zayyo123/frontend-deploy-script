import request from "@/utils/request";

// 获取机构保证金列表
export function getTeamDepositList(params) {
  return request({
    url: "/dispose/teamDeposit/getTeamDepositList",
    method: "get",
    params,
  });
}

// 根据 id 查询机构保证金
export function getTeamDepositById(params) {
  return request({
    url: "/dispose/teamDeposit/getById",
    method: "get",
    params,
  });
}

// 添加机构保证金
export function addTeamDeposit(data) {
  return request({
    url: "/dispose/teamDeposit/addTeamDeposit",
    method: "post",
    data,
  });
}

// 编辑机构保证金
export function updateTeamDeposit(data) {
  return request({
    url: "/dispose/teamDeposit/update",
    method: "post",
    data,
  });
}
