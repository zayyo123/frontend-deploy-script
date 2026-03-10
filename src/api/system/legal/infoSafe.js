import request from "@/utils/request";

//获取信息安全字段
export function getInfoSecurity() {
  return request({
    url: "/caseManage/setup/legal/getInfoSecurity",
    method: "get",
  });
}

//安全字段
export function updaetInfoSecurityState(data) {
  return request({
    url: "/caseManage/setup/legal/updaetInfoSecurityState",
    method: "post",
    data: data,
  });
}

//初始化员工已选择账号
export function initSelectedAccount(data) {
  return request({
    url: "/caseManage/setup/legal/initDesensitization",
    method: "post",
    data: data,
  });
}

// 查询人员脱敏设置详情（回显数据）
export function selectWithPersonDesensitization(query) {
  return request({
    url: "/caseManage/setup/legal/selectWithPersonDesensitization",
    method: "get",
    params: query,
  });
}
