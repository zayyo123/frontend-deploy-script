import request from "@/utils/request";

// 资料借阅审批（调诉通）- 列表
export function materialBorrowTsList(data) {
  return request({
    url: "/caseManage/approve/document/borrowing/list",
    method: "post",
    data,
  });
}

// 资料借阅审批（调诉通）- 通过
export function materialBorrowTsPass(data) {
  return request({
    url: "/caseManage/approve/document/borrowing/pass",
    method: "post",
    data,
  });
}

// 资料借阅审批（调诉通）- 拒绝
export function materialBorrowTsReject(data) {
  return request({
    url: "/caseManage/approve/document/borrowing/notPass",
    method: "post",
    data,
  });
}

// 资料借阅审批（调诉通）- 确认归还
export function materialBorrowTsConfirmReturn(data) {
  return request({
    url: "/caseManage/approve/document/borrowing/confirmReturn",
    method: "post",
    data,
  });
}

// 资料借阅审批（调诉通）- 审批进度
export function materialBorrowTsProce(query) {
  return request({
    url: "/caseManage/approve/document/borrowing/proce",
    method: "get",
    params: query,
  });
}

// 资料借阅审批（调诉通）- 详情
export function materialBorrowTsDetail(query) {
  return request({
    url: "/caseManage/approve/document/borrowing/detail",
    method: "get",
    params: query,
  });
}

