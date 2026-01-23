export default {
  getTableList: () => {
    return {
      code: 200,
      data: [
        {
          projectId: Math.random().toString(36).substring(2, 15),
          projectName: "1014不良产收购项目1",
          productType: "信用贷",
          projectStatus: "待方案审批",
          transferor: "东莞银行",
          debtTotalAmount: "1000000",
          debtPrincipal: "1000000",
          debtCount: "1000000",
          benchmarkDate: "2021-01-01",
          expectedAuctionDate: "2021-01-01",
          projectInitiator: "胡图图",
          projectInitiationTime: "2024-11-10 12:00:00",
          auditTime: "2021-01-01",
          expectedAuctionDate: "2021-01-01",
        }
      ],
      message: "success",
    };
  },
};
