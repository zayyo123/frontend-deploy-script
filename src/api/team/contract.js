import request from "@/utils/request";

// 获取机构合同列表
export function getTeamContractList(params) {
  return request({
    url: "/dispose/teamContract/getTeamContractList",
    method: "get",
    params,
  });
}

// 根据 id 查询机构合同
export function getTeamContractById(params) {
  return request({
    url: "/dispose/teamContract/getById",
    method: "get",
    params,
  });
}

// 添加机构合同
export function addTeamContract(data) {
  return request({
    url: "/dispose/teamContract/addTeamContract",
    method: "post",
    data,
  });
}

// 编辑机构合同
export function updateTeamContract(data) {
  return request({
    url: "/dispose/teamContract/update",
    method: "post",
    data,
  });
}

// 作废机构合同
export function revokeTeamContract(data) {
  return request({
    url: "/dispose/teamContract/revoke",
    method: "post",
    data,
  });
}

