import request from "@/utils/request";

// 查询诉讼配置列表
export function selectLawsuitConfigList(query) {
  return request({
    url: "/caseManage/lawsuitConfig/selectList",
    method: "get",
    params: query,
  });
}

// 删除诉讼配置
export function removeLawsuitConfig(id) {
  return request({
    url: "/caseManage/lawsuitConfig/remove",
    method: "delete",
    params: { id },
  });
}

// 添加诉讼配置
export function addLawsuitConfig(data) {
  return request({
    url: "/caseManage/lawsuitConfig/add",
    method: "put",
    data,
  });
}

// 编辑诉讼配置
export function editLawsuitConfig(data) {
  return request({
    url: "/caseManage/lawsuitConfig/edit",
    method: "post",
    data,
  });
}

// 查询诉讼配置详情
export function selectLawsuitConfigDetail(id) {
  return request({
    url: "/caseManage/lawsuitConfig/selectWithDetail",
    method: "get",
    params: { id },
  });
}

// 查询诉讼配置选项
export function selectLawsuitConfigOption(query) {
  return request({
    url: "/caseManage/lawsuitConfig/selectWithOption",
    method: "get",
    params: query,
  });
}

// 按类型查询诉讼配置选项
export function selectLawsuitConfigOptionByType(optionType) {
  return request({
    url: "/caseManage/lawsuitConfig/selectWithOptionByType",
    method: "get",
    params: { optionType },
  });
}
