import request from "@/utils/request";

//编辑联系人开关
export function updateWithContactSwitch(data) {
  return request({
    url: "/dispose/create/updateWithContactSwitch",
    method: "post",
    data: data,
  });
}

//数据回显

export function selectWithContactSwitch(data) {
  return request({
    url: "/dispose/create/selectWithContactSwitch",
    method: "get",
    params: data,
  });
}
