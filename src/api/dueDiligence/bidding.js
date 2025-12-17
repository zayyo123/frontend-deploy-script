import request from '@/utils/request'

export const selectListBiddingAcquisition = (query) => {
  return request({
    url: '/caseManage/acquisition/selectListBiddingAcquisition',
    method: 'get',
    params: query
  })
}



