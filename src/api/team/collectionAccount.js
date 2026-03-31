import request from "@/utils/request";

// 获取团队收款人账户最新
export function getTeamPayeeAccountLast(params) {
  return request({
    url: "/dispose/teamPayeeAccount/getTeamPayeeAccountLast",
    method: "get",
    params,
  });
}

// 更新收款人团队账户
export function updateTeamPayeeAccount(data) {
  return request({
    url: "/dispose/teamPayeeAccount/updateTeamPayeeAccount",
    method: "post",
    data,
  });
}
