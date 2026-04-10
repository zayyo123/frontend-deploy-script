import request from "@/utils/request";

// 获取团队风险培训名单
export function getTeamRiskTrainingList(params) {
  return request({
    url: "/dispose/teamRiskTraining/getTeamRiskTrainingList",
    method: "get",
    params,
  });
}

// 根据 id 获取团队风险培训名单
export function getTeamRiskTrainingById(params) {
  return request({
    url: "/dispose/teamRiskTraining/getTeamRiskTrainingById",
    method: "get",
    params,
  });
}

// 增加团队风险培训
export function addTeamRiskTraining(data) {
  return request({
    url: "/dispose/teamRiskTraining/addTeamRiskTraining",
    method: "post",
    data,
  });
}

// 修改团队风险培训
export function updateTeamRiskTraining(data) {
  return request({
    url: "/dispose/teamRiskTraining/updateTeamRiskTraining",
    method: "post",
    data,
  });
}
