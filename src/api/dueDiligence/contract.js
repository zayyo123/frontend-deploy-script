import request from '@/utils/request'

export const selectListContract = (query) => {
  return request({
    url: 'testUrl/caseManage/acquisition/selectListContract',
    method: 'get',
    params: query
  })
}

export const zcAddApprove = (data) => {
  return request({
    url: 'testUrl/caseManage/zws_zc_approve/zcAddApprove',
    method: 'post',
    data
  })
}


