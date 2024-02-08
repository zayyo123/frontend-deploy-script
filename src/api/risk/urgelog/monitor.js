import request from '@/utils/request'

// 查询参列表
export function monitorList(query) {
  return request({
    url: '/caseManage/record/urge/monitor/list',
    method: 'get',
    params: query
  })
}

//获取催记列表
export function urgeList(query) {
  return request({
    url: '/caseManage/record/urge/list',
    method: 'get',
    params: query
  })
}

//删除催记 
export function deletedUrgeMonitor(data) {
  return request({
    url: '/caseManage/record/urge/deleted',
    method: 'post',
    data: data
  })
}

//获取催记监控-id
export function getUrgeMonitor(id) {
  return request({
    url: '/caseManage/record/urge/get',
    method: 'get',
    params: {id: id}
  })
}

//获取联系人下拉
export function getContacts(caseId) {
  return request({
    url: '/caseManage/case/info/contact/getOption',
    method: 'get',
    params: { caseId: caseId }
  })
}

//获取联络渠道
export function getContactChannel() {
  return request({
    url: '/caseManage/case/start/getContactChannel',
    method: 'get'
  })
}

//获取催收状态
export function getUrgeStateByFollowUp(query) {
  return request({
    url: '/caseManage/case/start/getUrgeStateByFollowUp',
    method: 'get',
    params: query
  })
}

//获取标签
export function getLabel() {
  return request({
    url: '/caseManage/record/urge/userLabel/getLabel',
    method: 'get',
  })
}

//编辑标签
export function editLabel(data) {
  return request({
    url: '/caseManage/record/urge/userLabel/edit',
    method: 'post',
    data: data
  })
}

//编辑催记
export function editUrgeMonitor(data) {
  return request({
    url: '/caseManage/record/urge/edit',
    method: 'post',
    data: data
  })
}

