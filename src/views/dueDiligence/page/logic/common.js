// 表单构造数据
export const formDeployInfo = {
  projectAccounting: {
    title: "新增支付建账申请",
    detailsTitle: "支付建账详情",
    btnName: "新增建账",
    tabList: [{ label: "支付建账", value: "0", prop: "0" }],
    titleProp: "title",
    formList: [
      { label: "流程标题", prop: "title", span: 12, type: "input" },
      {
        label: "付款单申请流水号",
        prop: "paymentSerialNumber",
        span: 12,
        type: "input",
      },
      { label: "付款单状态", prop: "paymentStatus", span: 12, type: "select" },
      { label: "付款类型", prop: "paymentType", span: 12, type: "select" },
      { label: "收款账号", prop: "accountNumber", span: 12, type: "input" },
      { label: "收款账户名称", prop: "accountName", span: 12, type: "input" },
      { label: "收款人", prop: "receiver", span: 12, type: "input" },
      { label: "开户行", prop: "bankName", span: 12, type: "input" },
      {
        label: "合同金额（元）",
        prop: "contractAmount",
        span: 12,
        type: "input",
      },
      { label: "申请金额（元）", prop: "applyAmount", span: 12, type: "input" },
      { label: "备注", prop: "remark", span: 24, type: "textarea" },
    ],
    tableTitle: "支付建账列表",
    tableList: [
      { label: "流程标题", prop: "title", width: 120 },
      { label: "建账状态", prop: "accountingStatus", width: 120 },
      { label: "付款单申请流水号", prop: "paymentSerialNumber", width: 120 },
      { label: "付款单状态", prop: "paymentStatus", width: 120 },
      { label: "付款类型", prop: "paymentType", width: 120 },
      { label: "收款账号", prop: "accountNumber", width: 120 },
      { label: "账户名", prop: "accountName", width: 120 },
      { label: "收款人", prop: "receiver", width: 120 },
      { label: "开户行", prop: "bankName", width: 120 },
      { label: "合同金额", prop: "contractAmount", width: 120 },
      { label: "申请金额", prop: "applyAmount", width: 120 },
      { label: "备注", prop: "remark", width: 120 },
      { label: "申请人", prop: "applicant", width: 120 },
      { label: "申请时间", prop: "applyDate", width: 120 },
      { label: "附件", prop: "attachments", width: 120 },
    ],
  },
  contract: {
    title: "新增合同",
    detailsTitle: "合同详情",
    btnName: "新增合同",
    tabList: [
      { label: "会议决策", value: "0", prop: "conference" },
      { label: "竞价收购", value: "1", prop: "bidding" },
      { label: "合同发起", value: "2", prop: "contract" },
    ],
    titleProp: "contract_processTitle",
    formList: [
      {
        label: "流程标题",
        prop: "title",
        span: 12,
        type: "input",
        maxlength: 50
      },
      {
        label: "合同名称",
        prop: "contractName",
        span: 12,
        type: "input",
        maxlength: 30
      },
      {
        label: "合同编号",
        prop: "contractNumber",
        span: 12,
        type: "input",
        maxlength: 50
      },
      {
        label: "合同类型",
        prop: "contractType",
        span: 12,
        type: "input",
        maxlength: 20
      },
      {
        label: "合同状态",
        prop: "contractStatus",
        span: 12,
        type: "select",
      },
      {
        label: "发起方式",
        prop: "initiatorType",
        span: 12,
        type: "select",
      },
      { label: "签署份数", prop: "signCount", span: 12, type: "input" },
      { label: "印章类型", prop: "sealType", span: 12, type: "select" },
      // { label: '备注', prop: 'remark', span: 24, type: 'textarea' },
    ],
    tableTitle: "合同列表",
    tableList: [
      { label: "合同名称", prop: "projectName", width: 120 },
      { label: "合同编号", prop: "contractNumber", width: 120 },
      { label: "合同类型", prop: "contractType", width: 120 },
      { label: "合同状态", prop: "contractApproveStatus", width: 120 },
      { label: "发起方式", prop: "initiatorType", width: 120 },
      { label: "签署份数", prop: "signCount", width: 120 },
      { label: "印章类型", prop: "sealType", width: 120 },
      { label: "备注", prop: "remark", width: 120 },
      { label: "创建人", prop: "createBy", width: 120 },
      { label: "创建时间", prop: "createTime", width: 120 },
      { label: "附件", prop: "attachment", width: 120 },
    ],
  },
  conference: {
    title: "新增会议决策",
    detailsTitle: "会议决策",
    btnName: "添加会议决策",
    tabList: [
      { label: "会议决策", value: "0", prop: "conference" },
      { label: "竞价收购", value: "1", prop: "bidding" },
      { label: "合同发起", value: "2", prop: "contract" },
    ],
    titleProp: "conference_processTitle",
    formList: [
      {
        label: "是否通过",
        prop: "conference_decisionStatus",
        span: 12,
        type: "radio",
      },
      // { label: '流程标题', prop: 'conference_processTitle', span: 12, type: 'input' },
      {
        label: "会议标题",
        prop: "conference_meetingTitle",
        span: 12,
        type: "input",
        maxlength: 50
      },
      {
        label: "决策时间",
        prop: "conference_meetingDate",
        span: 12,
        type: "date",
        format: "YYYY-MM-DD HH:mm:ss",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
      },
      {
        label: "决策文号",
        prop: "conference_decisionNumber",
        span: 12,
        type: "input",
        maxlength: 30
      },
      {
        label: "决策结果",
        prop: "conference_decisionResult",
        span: 12,
        type: "select",
      },
      {
        label: "备注",
        prop: "conference_remark",
        maxlength: 1000,
        span: 24,
        type: "textarea",
      },
    ],
    tableTitle: "会议列表",
    tableList: [
      { label: "会议标题", prop: "meetingTitle", width: 120 },
      { label: "决策时间", prop: "meetingDate", width: 120 },
      { label: "决策文号", prop: "decisionNumber", width: 120 },
      { label: "决策结果", prop: "decisionResult", width: 120 },
      { label: "创建人", prop: "createBy", width: 120 },
      { label: "创建时间", prop: "createTime", width: 120 },
      { label: "是否通过", prop: "decisionStatus", width: 120 },
      { label: "备注", prop: "remark", width: 120 },
      { label: "附件", prop: "attachment", width: 120 },
    ],
  },
  bidding: {
    title: '新增竞价申请',
    detailsTitle: "竞价详情",
    btnName: "新增竞价申请",
    tabList: [
      { label: "会议决策", value: "0", prop: "conference" },
      { label: "竞价收购", value: "1", prop: "bidding" },
      { label: "合同发起", value: "2", prop: "contract" },
    ],
    titleProp: "bidding_processTitle",
    formList: [
      {
        label: "流程标题",
        prop: "title",
        span: 12,
        type: "input",
        maxlength: 50
      },
      {
        label: "投标方式",
        prop: "biddingMethod",
        span: 12,
        type: "select",
      },
      {
        label: "报价金额",
        prop: "price",
        span: 12,
        type: "input",
      },
      {
        label: "是否用印",
        prop: "isSeal",
        span: 12,
        type: "radio",
      },
      { label: "印章类型", prop: "sealType", span: 12, type: "select" },
      { label: "备注", prop: "remark", span: 24, type: "textarea", maxlength: 500 },
    ],
    tableTitle: "竞价列表",
    tableList: [
      { label: "流程标题", prop: "title", width: 120 },
      { label: "项目名称", prop: "projectName", width: 120 },
      { label: "竞价状态", prop: "biddingStatus", width: 120 },
      { label: "产品类型", prop: "productType", width: 120 },
      { label: "投标方式", prop: "biddingMethod", width: 120 },
      { label: "报价金额", prop: "price", width: 120 },
      { label: "是否用印", prop: "isSeal", width: 120 },
      { label: "印章类型", prop: "sealType", width: 120 },
      { label: "备注", prop: "remark", width: 120 },
      { label: "申请人", prop: "createBy", width: 120 },
      { label: "申请部门", prop: "createByDepartment", width: 120 },
      { label: "申请时间", prop: "createTime", width: 120 },
      { label: "附件", prop: "attachment", width: 120 },
    ],
  },
  startNapeList: {
    title: "基本信息",
    detailsTitle: "基本信息",
    tabList: [{ label: "项目立项", value: "0", prop: "0" }],
    titleProp: "title",
    formList: [
      {
        label: "流程标题",
        prop: "title",
        span: 24,
        type: "input",
        maxlength: 50,
      },
      {
        label: "项目名称",
        prop: "projectName",
        span: 12,
        type: "input",
        maxlength: 50,
      },
      {
        label: "项目ID",
        prop: "projectId",
        span: 12,
        disabled: true,
        type: "input",
        disabled: true,
        disabledPlaceholder: "系统自动生成，不可修改",
      },
      { label: "资产转让方", prop: "transferor", span: 12, type: "select" },
      { label: "产品类型", prop: "productName", span: 12, type: "select" },
      {
        label: "债权总金额",
        prop: "totalDebt",
        span: 12,
        type: "input",
        isNum: true,
      },
      {
        label: "债权本金（元）",
        prop: "principal",
        span: 12,
        type: "input",
        isNum: true,
        instruct: true,
      },
      {
        label: "债权本息（元）",
        prop: "principalInterest",
        span: 12,
        type: "input",
        isNum: true,
      },
      { label: "户数", prop: "householdCount", span: 12, type: "input" },
      { label: "是否需要保证金", prop: "isMargin", span: 12, type: "radio" },
      {
        label: "保证金额（元）",
        prop: "marginAmount",
        span: 12,
        type: "input",
        show: (form) => form.isMargin === 1,
        isNum: true,
      },
      { label: "基准日", prop: "baseDate", span: 12, type: "date" },
      {
        label: "预计竞价日期",
        prop: "planBiddingDate",
        span: 12,
        type: "date",
      },
      { label: "投标方式", prop: "biddingMethod", span: 12, type: "select" },
      {
        label: "报价上限（元）",
        prop: "priceLimit",
        span: 12,
        type: "input",
        isNum: true,
      },
      { label: "项目主办", prop: "projectHostName", span: 12, type: "select" },
      {
        label: "项目承办",
        prop: "projectOrganizeName",
        span: 12,
        type: "select",
      },
      {
        label: "申请人",
        prop: "createBy",
        span: 12,
        show: (form) => form.isDetails == 1 && form.projectStatus !== '新增立项',
      },
      {
        label: "申请时间",
        prop: "createTime",
        span: 12,
        show: (form) => form.isDetails == 1 && form.projectStatus !== '新增立项',
      },
    ],
  },
  schemeApproval: {
    title: "基本信息",
    detailsTitle: "基本信息",
    tabList: [{ label: "项目方案审批", value: "0", prop: "0" }],
    titleProp: "title",
    formList: [
      {
        label: "流程标题",
        prop: "title",
        span: 24,
        type: "input",
        maxlength: 50,
      },
      {
        label: "项目名称",
        prop: "projectName",
        span: 12,
        type: "input",
        maxlength: 50,
      },
      {
        label: "项目ID",
        prop: "projectId",
        span: 12,
        disabled: true,
        type: "input",
        disabled: true,
        disabledPlaceholder: "系统自动生成，不可修改",
      },
      { label: "资产转让方", prop: "transferor", span: 12, type: "select" },
      { label: "产品类型", prop: "productName", span: 12, type: "select" },
      {
        label: "债权总金额",
        prop: "totalDebt",
        span: 12,
        type: "input",
        isNum: true,
      },
      {
        label: "债权本金（元）",
        prop: "principal",
        span: 12,
        type: "input",
        isNum: true,
        instruct: true,
      },
      {
        label: "债权本息（元）",
        prop: "principalInterest",
        span: 12,
        type: "input",
        isNum: true,
      },
      { label: "户数", prop: "householdCount", span: 12, type: "input" },
      { label: "是否需要保证金", prop: "isMargin", span: 12, type: "radio" },
      {
        label: "保证金额（元）",
        prop: "marginAmount",
        span: 12,
        type: "input",
        show: (form) => form.isMargin === 1,
        isNum: true,
      },
      { label: "基准日", prop: "baseDate", span: 12, type: "date" },
      {
        label: "预计竞价日期",
        prop: "planBiddingDate",
        span: 12,
        type: "date",
      },
      { label: "投标方式", prop: "biddingMethod", span: 12, type: "select" },
      {
        label: "报价上限（元）",
        prop: "priceLimit",
        span: 12,
        type: "input",
        isNum: true,
      },
      { label: "项目主办", prop: "projectHostName", span: 12, type: "select" },
      {
        label: "项目承办",
        prop: "projectOrganizeName",
        span: 12,
        type: "select",
      },
      {
        label: "申请人",
        prop: "createBy",
        span: 12,
        type: "input",
        isDetails: 1,
      },
      {
        label: "申请时间",
        prop: "createTime",
        span: 12,
        type: "input",
        isDetails: 1,
      },
    ],
  },
}

// 附件配置信息
export const rawFileInfo = {
  schemeApproval: [
    { label: "立项报告", prop: "schemeApproval_feasibilityReport" },
    { label: "资产评估表", prop: "schemeApproval_fileList" },
    { label: "其他附件", prop: "schemeApproval_ohterFileList" },
  ],
  contract: [
    { label: "合同附件:", prop: "conProposalList" },
    { label: "其他附件:", prop: "projProposalList" },
  ],
  bidding: [{ label: "附件:", prop: "projProposalList" }],
  conference: [{ label: "附件:", prop: "projProposalList" }],
  projectAccounting: [{ label: "其他附件", prop: "projProposalList" }],
  startNapeList: [
    { label: "立项报告", prop: "projProposalList" },
    { label: "资产评估表", prop: "assetEvaluationList" },
    { label: "其他附件", prop: "otherAccessoryList" },
  ],
}

// 表单校验规则
export function getRules(form) {
  return  {
    projectAccounting: {
      title: [
        { required: true, message: "请输入流程标题", trigger: "blur" },
        { max: 50, message: "最多50个字符", trigger: "blur" },
      ],
      paymentSerialNumber: [
        { required: true, message: "请输入付款单申请流水号", trigger: "blur" },
        { max: 30, message: "最多30个字符", trigger: "blur" },
      ],
      paymentStatus: [
        { required: true, message: "请选择付款单状态", trigger: "change" },
      ],
      paymentType: [
        { required: true, message: "请选择付款类型", trigger: "change" },
      ],
      accountNumber: [
        { required: true, message: "请输入收款账号", trigger: "blur" },
        { max: 30, message: "最多30个字符", trigger: "blur" },
      ],
      accountName: [
        { required: true, message: "请输入账户名", trigger: "blur" },
        { max: 30, message: "最多30个字符", trigger: "blur" },
      ],
      receiver: [
        { required: true, message: "请输入收款人", trigger: "blur" },
        { max: 30, message: "最多30个字符", trigger: "blur" },
      ],
      bankName: [
        { required: true, message: "请输入开户行", trigger: "blur" },
        { max: 30, message: "最多30个字符", trigger: "blur" },
      ],
      contractAmount: [
        { required: true, message: "请输入合同金额", trigger: "blur" },
        {pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,message: "请输入正数，最多两位小数",trigger: "blur"},
      ],
      applyAmount: [
        { required: true, message: "请输入申请金额", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入正数，最多两位小数",
          trigger: "blur",
        },
      ],
      remark: [{ max: 1000, message: "最多1000个字符", trigger: "blur" }],
    },
    startNapeList: {
      title: [{ required: true, message: "请输入流程标题", trigger: "blur" }],
      projectName: [
        { required: true, message: "请输入项目名称", trigger: "blur" },
      ],
      transferor: [
        { required: true, message: "请选择资产转让方", trigger: "change" },
      ],
      productName: [
        { required: true, message: "请选择产品类型", trigger: "change" },
      ],
      totalDebt: [
        { required: true, message: "请输入债权总金额", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入数字，最多两位小数",
          trigger: "blur",
        },
      ],
      principal: [
        { required: true, message: "请输入债权本金", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入数字，最多两位小数",
          trigger: "blur",
        },
      ],
      principalInterest: [
        { required: true, message: "请输入债权本息", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入数字，最多两位小数",
          trigger: "blur",
        },
      ],
      householdCount: [
        { required: true, message: "请输入户数", trigger: "blur" },
        { pattern: /^([1-9]\d*)$/, message: "请输入正整数", trigger: "blur" },
      ],
      isMargin: [
        { required: true, message: "请选择是否需要保证金", trigger: "change" },
      ],
      marginAmount: [
        { required: true, message: "请输入保证金额", trigger: "blur" },
        {pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,message: "请输入正数，最多两位小数",trigger: "blur"},
      ],
      baseDate: [
        { required: true, message: "请选择基准日", trigger: "change" },
      ],
      planBiddingDate: [
        { required: true, message: "请选择预计竞价日期", trigger: "change" },
      ],
      biddingMethod: [
        { required: true, message: "请选择投标方式", trigger: "change" },
      ],
      priceLimit: [
        { required: true, message: "请输入报价上限", trigger: "blur" },
        {pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,message: "请输入正数，最多两位小数",trigger: "blur"},
      ],
      projectHostName: [
        { required: true, message: "请选择项目主办", trigger: "blur" },
      ],
      projectOrganizeName: [
        { required: true, message: "请选择项目承办", trigger: "change" },
      ],
      projProposalList: [
        {
          required: true,
          validator: (rule, value, callback) => {
            if (!value || value.length === 0) {
              callback(new Error("请上传立项报告"));
            } else {
              callback();
            }
          },
          trigger: ["change", "blur"],
        },
      ],
    },
    schemeApproval: {
      title: [{ required: true, message: "请输入流程标题", trigger: "blur" }],
      projectName: [
        { required: true, message: "请输入项目名称", trigger: "blur" },
      ],
      approveId: [{ required: true, message: "请输入项目Id", trigger: "blur" }],
      transferor: [
        { required: true, message: "请选择资产转让方", trigger: "change" },
      ],
      productName: [
        { required: true, message: "请选择产品类型", trigger: "change" },
      ],
      totalDebt: [
        { required: true, message: "请输入债权总金额", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入数字，最多两位小数",
          trigger: "blur",
        },
      ],
      principal: [
        { required: true, message: "请输入债权本金", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入数字，最多两位小数",
          trigger: "blur",
        },
      ],
      principalInterest: [
        { required: true, message: "请输入债权本息", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入数字，最多两位小数",
          trigger: "blur",
        },
      ],
      householdCount: [
        { required: true, message: "请输入户数", trigger: "blur" },
        { pattern: /^([1-9]\d*)$/, message: "请输入正整数", trigger: "blur" },
      ],
      isMargin: [
        { required: true, message: "请选择是否需要保证金", trigger: "change" },
      ],
      marginAmount: [
        { required: true, message: "请输入保证金额", trigger: "blur" },
        {pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,message: "请输入正数，最多两位小数",trigger: "blur"},
      ],
      baseDate: [
        { required: true, message: "请选择基准日", trigger: "change" },
      ],
      planBiddingDate: [
        { required: true, message: "请选择预计竞价日期", trigger: "change" },
      ],
      biddingMethod: [
        { required: true, message: "请选择投标方式", trigger: "change" },
      ],
      priceLimit: [
        { required: true, message: "请输入报价上限", trigger: "blur" },
        {pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,message: "请输入正数，最多两位小数",trigger: "blur"},
      ],
      projectHostName: [
        { required: true, message: "请选择项目主办", trigger: "blur" },
      ],
      projectOrganizeName: [
        { required: true, message: "请选择项目承办", trigger: "change" },
      ],
      projProposalList: [
        {
          required: true,
          validator: (rule, value, callback) => {
            if (!value || value.length === 0) {
              callback(new Error("请上传立项报告"));
            } else {
              callback();
            }
          },
          trigger: ["change", "blur"],
        },
      ],
    },
    contract: {
      title: [
        { required: true, message: "请输入流程标题", trigger: "blur" },
        { max: 50, message: "最多输入50个字符", trigger: "blur" },
      ],
      contractName: [
        { required: true, message: "请输入合同名称", trigger: "blur" },
        { max: 30, message: "最多输入30个字符", trigger: "blur" },
      ],
      contractNumber: [
        { required: true, message: "请输入合同编号", trigger: "blur" },
        { max: 50, message: "最多输入50个字符", trigger: "blur" },
      ],
      contractType: [
        { required: true, message: "请输入合同类型", trigger: "blur" },
        { max: 20, message: "最多输入20个字符", trigger: "blur" },
      ],
      contractStatus: [
        { required: true, message: "请选择合同状态", trigger: "change" },
      ],
      initiatorType: [
        { required: true, message: "请选择发起方式", trigger: "change" },
      ],
      signCount: [
        { required: true, message: "请输入签署份数", trigger: "blur" },
        { pattern: /^([1-9]\d*)$/, message: "请输入正整数", trigger: "blur" },
      ],
      sealType: [
        { required: true, message: "请选择印章类型", trigger: "change" },
      ],
    },
    conference: {
      projectId: [{ required: true, message: "请输入项目ID", trigger: "blur" }],
      decisionStatus: [
        { required: true, message: "请选择是否通过", trigger: "change" },
      ],
      meetingTitle: [
        { required: true, message: "请输入会议标题", trigger: "blur" },
        { max: 50, message: "最多输入50个字符", trigger: "blur" },
      ],
      meetingDate: [
        { required: true, message: "请输入决策时间", trigger: "blur" },
      ],
      decisionNumber: [
        { required: true, message: "请输入决策文号", trigger: "blur" },
        { max: 30, message: "最多输入30个字符", trigger: "blur" },
      ],
      decisionResult: [
        { required: true, message: "请输入决策结果", trigger: "blur" },
        { max: 20, message: "最多输入20个字符", trigger: "blur" },
      ],
      remark: [{ max: 1000, message: "最多输入1000个字符", trigger: "blur" }],
    },
    bidding: {
      title: [
        { required: true, message: "请输入流程标题", trigger: "blur" },
        { max: 50, message: "最多输入50个字符", trigger: "blur" },
      ],
      biddingMethod: [
        { required: true, message: "请选择投标方式", trigger: "blur" },
      ],
      price: [
        { required: true, message: "请输入报价金额", trigger: "blur" },
        {
          pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
          message: "请输入正数，最多两位小数",
          trigger: "blur",
        },
      ],
      isSeal: [
        { required: true, message: "请选择是否用印", trigger: "blur" },
      ],
      sealType: [
        {
          required: true,
          message: "请选择印章类型",
          validator: (rule, value, callback) => {
            // 只有当isSealStr为"是"时才必填
            if (form.isSeal === 1 && (!value || value === "")) {
              callback(new Error("请选择印章类型"));
            } else {
              callback();
            }
          },
          trigger: "blur",
        },
      ],
      remark: [{ max: 1000, message: "最多输入1000个字符", trigger: "blur" }],
    },
  }
}


// 处理附件参数数据
export function handleFileList(list) {
    return (list || []).map((f) => ({
      id:f.id,
      firstName: f.name || f.originalFilename ||  f.firstName  || "",
      modifyName: f.response?.data?.name || f.modifyName || "",
      fileUrl: f.url || f.fileUrl || (f.response && f.response.data && f.response.data.url) || "",
    }));
  }


  /**
 * 转换对象中的数字字段
 * @param {Object} obj - 要处理的对象
 * @param {Array} fields - 需要转换为数字的字段名数组
 * @returns {Object} 处理后的新对象
 */
export function convertNumericFields(obj, fields) {
  const result = { ...obj };
  
  fields.forEach(key => {
    if (key in result) {
      const val = result[key];
      // 只有当值存在且不是数字时才尝试转换
      if (val != null && val !== '' && typeof val !== 'number') {
        const num = Number(val);
        // 仅当转换成功且不是NaN时才替换原值
        if (!isNaN(num)) {
          result[key] = num;
        }
      }
    }
  });
  
  return result;
}

/**
 * 处理文件列表字段
 * @param {Object} data - 原始数据对象 
 * @param {Array} fileListKeys - 需要处理的文件列表字段名数组
 * @param {Function} fileListHandler - 文件列表处理函数
 * @returns {Object} 处理后的新对象
 */
export function processFileLists(data, fileListKeys, fileListHandler) {
  const processed = { ...data };
  fileListKeys.forEach(key => {
    if (key in processed && processed[key]) {
      processed[key] = fileListHandler(processed[key]);
    }
  });
  return processed;
}

/**
 * 从对象中挑选指定属性
 * @param {Object} obj - 源对象
 * @param {Array} keys - 需要挑选的属性名数组
 * @returns {Object} 包含挑选属性的新对象
 */
export function pick(obj, keys) {
  return keys.reduce((acc, key) => {
    if (key in obj) {
      acc[key] = obj[key];
    }
    return acc;
  }, {});
}

/**
 * 构建基础提交数据
 * @param {Object} formData - 表单数据
 * @param {Object} rowData - 行数据
 * @param {String} approveCode - 审批代码
 * @param {Array} fileListKeys - 文件列表字段名数组
 * @param {Array} numericFields - 数字字段名数组
 * @returns {Object} 构建好的提交数据
 */
export function buildBaseSubmitData(
  formData,
  rowData,
  approveCode,
  fileListKeys,
  numericFields,
) {
  // 先处理数字字段转换
  const processedFormData = convertNumericFields(formData, numericFields);
  
  return {
    approveCode,
    approveData: {
      ...processedFormData,
      ...pick(rowData, ['approveId', 'id', 'projectId']),
      ...processFileLists(processedFormData, fileListKeys, handleFileList)
    }
  };
}
