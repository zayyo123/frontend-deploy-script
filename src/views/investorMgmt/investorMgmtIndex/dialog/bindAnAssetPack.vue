<template>
  <el-dialog title="绑定资产包" v-model="open" width="850px" :before-close="cancel" append-to-body>
    <el-form :model="form" v-loading="loading" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="已选人员" prop="userId">
        <el-select v-model="form.userId" placeholder="请输入或选择已选人员" clearable filterable :reserve-keyword="false" multiple
          style="width: 90%">
          <el-option v-for="item in personnel" :key="item.userId" :label="`${item.nickName}(${item.employeeId})`"
            :value="item.userId" />
        </el-select>
      </el-form-item>
      <el-form-item label="选择资产包" prop="packageNameList">
        <SelectBox ref="SelectBoxRef" v-model:selectOptions="packageNameOptions"
          v-model:selectedArr="form.packageNameList" style="width:90%" />
      </el-form-item>
      <el-form-item label="投资开始日期" v-if="packageListShow.length">
        <div class="package-list" style="width: 90%">
          <div class="package-item mb10" v-for="v in packageListShow" :key="v">
            <Tooltip :content="`${v.packageName}`" :length="20" />
            <el-date-picker style="width: 100%;" class="ml20" v-model="v.investmentStartDate" placeholder="请选择投资日期"
              value-format="YYYY-MM-DD" type="date" />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="报表显示" prop="reportList">
        <el-row :gutter="24">
          <el-col v-for="(v, key) in reportList" :key="v" :span="8">
            <el-checkbox v-model="v[v.prop]" :key="v[v.prop]" :label="v.label" :value="v.label"
              @change="handleChangeReport(v, key)">
              {{ v.label }}
              <ReportInfo :dataList="v.dataList" :index="key" v-model:selectedArr="v.children" :key="v.children" />
            </el-checkbox>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="授权案件详情" prop="authorizationDetails">
        <el-radio-group v-model="form.authorizationDetails">
          <el-radio v-for="(v, i) in isNoEnum" :key="i" :name="i" :label="i">{{ v }} </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class=" dialog-footer">
        <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
        <el-button @click="cancel" :loading="loading">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { isNoEnum } from "@/utils/enum";
import SelectBox from '../components/selectBox';
import ReportInfo from "../popover/reportInfo";
import { getDictRedemptionOrderApi } from "@/api/options";
import { gitManageList, updateInvestorConfig, getAssetBatchNumsByIdApi } from "@/api/investorMgmt/investorMgmtIndex";
const emit = defineEmits(["parentgetList"]);
const { proxy } = getCurrentInstance();
const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {
    packageNameList: [],
    authorizationDetails: '1',
  },
  rules: {
    userId: [{ required: true, message: '请选择人员', trigger: 'change' }],
    reportDisplayDto: [{ required: true, message: '请选择报表', trigger: 'blur' }],
    packageNameList: [{ required: true, message: '请选择资产包', trigger: 'blur' }],
    authorizationDetails: [{ required: true, message: '请选择授权案件详情', trigger: 'blur' }],
  }
})
const { form, rules } = toRefs(data);
const reportList = ref({
  batchRecoveryRateDto: {
    label: '批次回收率情况表 ',
    prop: 'whetherBatchRecoveryRateDto',
    children: [],
    dataList: [
      { label: '未偿本金（单位：元）', prop: 'outstandingPrincipal' },
      { label: '债项数量', prop: 'numberOfDebts' },
      { label: '借款人户数', prop: 'numberOfBorrowers' },
      { label: '户均本金（单位：元）', prop: 'principalPerHousehold' },
      { label: '投资金额（单位：元）', prop: 'theAmountInvested' },
      { label: '累计投资本金回收额（单位：元）', prop: 'cumulativeReturnOnPrincipalInvested' },
      { label: '回收率', prop: 'recovery' },
      { label: '本年已实现回收金额（单位：元）', prop: 'amountOfRecovery' },
      { label: '本年回收目标（单位：元）', prop: 'recyclingTargets' },
      { label: '本年回收目标达成率', prop: 'recyclingTargetsRates' },
      { label: '年月', prop: 'timeForDataStatistics' },
      { label: '本月初委案笔数', prop: 'commissionedCasesBeginMonth' },
      { label: '本月初委案户数', prop: 'commissionedHouseholdsBeginMonth' },
      { label: '剩余本金（单位：元）', prop: 'remainingPrincipal' },
      { label: '本月委案笔数', prop: 'commissionedCasesThisMonth' },
      { label: '本月委案户数', prop: 'commissionedHouseholdsThisMonth' },
      { label: '委案本金比例', prop: 'commissionedPrincipalProportion' },
      { label: '本月回款额（单位：元）', prop: 'repaymentThisMonth' },
      { label: '本月委案本金回收率', prop: 'commissionedPrincipalRecoveryThisMonth' },
      { label: '本月目标（单位：元）', prop: 'goalOfTheMonth' },
      { label: '本月目标达成率', prop: 'achievementRateOfThisMonthTarget' },
    ]
  },
  assetReportDto: {
    label: '委案情况报表 ',
    prop: 'whetherAssetReportDto',
    children: [],
    dataList: [
      { label: '资产批次号', prop: 'assetBatchNumber' },
      { label: '资产包名称(单位：元)', prop: 'assetPackageName' },
      { label: '债权方(单位：元)', prop: 'creditorpropy' },
      { label: '资产包总债权金额(单位：元)', prop: 'totalAssetPackageClaimsAmount' },
      { label: '剩余债权金额(单位：元)', prop: 'remainingClaimsAmount' },
      { label: '总债权本金(单位：元)', prop: 'totalClaimsPrincipal' },
      { label: '剩余债权本金(单位：元)', prop: 'remainingClaimsPrincipal' },
      { label: '总笔数', prop: 'totalCount' },
      { label: '已结清笔数', prop: 'settledCount' },
      { label: '当月可委案笔数', prop: 'availableCommissionCountThisMonth' },
      { label: '当月委案比例(当月委案笔数/当月可委案笔数)', prop: 'commissionRatioThisMonth' },
      { label: '当月已委案笔数', prop: 'commissionedCountThisMonth' },
      { label: '当月委案本金(债权本金)', prop: 'commissionedPrincipalThisMonth' },
    ]
  },
  disposalOfRecoveredFundsDto: {
    label: '处置回款额表 ',
    prop: 'whetherDisposalOfRecoveredFundsDto',
    children: [],
    dataList: [
      { label: '日期', prop: 'date' },
      { label: '当月实际入账金额(单位：元)', prop: 'theAmountRecovered' },
      { label: '当月实际结算金额(单位：元)', prop: 'theAmountCredited' },
      { label: '当月未归属金额(单位：元)', prop: 'unaccountedAmount' },
      { label: '本金回收率%', prop: 'principalRecoveryRate' },
    ]
  },
  projectManagementDto: {
    label: '项目经营表 ',
    prop: 'whetherProjectManagementDto',
    children: [],
    dataList: [{ label: '日期', prop: 'date' },
    { label: '资产包名称', prop: 'assetPackageName' },
    { label: '债权转让时间', prop: 'timeOfDebtTransfer' },
    { label: '总债权转让户数', prop: 'totalNumberOfDebtTransferAccounts' },
    { label: '未结清债权转让户数', prop: 'numberOfOutstandingDebtTransferAccounts' },
    { label: '总债权转让笔数', prop: 'totalNumberOfDebtTransfers' },
    { label: '未结清债权转让笔数', prop: 'numberOfOutstandingDebtTransfers' },
    { label: '债权转让剩余本金（单位：元）', prop: 'remainingPrincipalOfDebtTransfer' },
    { label: '债权转让总额（单位：元）', prop: 'totalAmountOfDebtTransfer' },
    ]
  },
  variousDisposalMethodsDto: {
    label: '各处置方式回收数据表',
    prop: 'whetherVariousDisposalMethodsDto',
    children: [],
    dataList: [
      { label: '日期', prop: 'date' },
      { label: '当月实际结算金额（单位：元）', prop: 'theAmountCredited' },
      { label: '催收调解回款额(单位：元)', prop: 'collectionAndMediation' },
      { label: '催收调解回款额占比%', prop: 'collectionAndMediationRate' },
      { label: '诉讼回款额(单位：元)', prop: 'lawsuitRecovered' },
      { label: '诉讼回款额占比%', prop: 'lawsuitRecoveredRate' },
      { label: '仲裁回款额(单位：元)', prop: 'arbitrationProceeds' },
      { label: '仲裁回款额占比%', prop: 'arbitrationProceedsRate' },
    ]
  },
  investorReturnsDto: {
    label: '投资人收益表',
    prop: 'whetherInvestorReturnsDto',
    children: [],
    dataList: [
      { label: '日期', prop: 'date' },
      { label: '资产包名称', prop: 'packageName' },
      { label: '兑付顺序', prop: 'redemptionOrder' },
      { label: '投资方名称', prop: 'investorName' },
      { label: '债权方', prop: 'creditorpropy' },
      { label: '投资金额(单位：元)', prop: 'theAmountInvested' },
      { label: '已回收金额(单位：元)', prop: 'theAmountRecovered' },
      { label: '扣除处置费用后收入(单位：元)', prop: 'netIncome' },
      { label: '收入占比(单位：元)', prop: 'incomeShare' },
      { label: '当月本金回收率%', prop: 'principalRecovery' },
      { label: '已实现收益(单位：元)', prop: 'realizedGains' },
      { label: '已收取管理费(单位：元)', prop: 'managementFee' },
    ]
  },
  amcRelatedExpensesDto: {
    label: 'AMC相关费用表',
    prop: 'whetherAmcRelatedExpensesDto',
    children: [],
    dataList: [
      { label: '日期', prop: 'date' },
      { label: '资产包名称', prop: 'packageName' },
      { label: '当月AMC管理费结算金额(单位：元)', prop: 'managementFee' },
      { label: '管理费点值%', prop: 'earningsFromFunds' },
      { label: '当月AMC资金收益结算金额(单位：元)', prop: 'realizedGains' },
      { label: '资金收益点值%', prop: 'earningsFromFundsRate' },
    ]
  },
  disposalCostsDto: {
    label: '处置费用表',
    prop: 'whetherDisposalCostsDto',
    children: [],
    dataList: [
      { label: '日期', prop: 'date' },
      { label: '资产包名称', prop: 'packageName' },
      { label: '实际结算金额(单位：元)', prop: 'theAmountCredited' },
      { label: '处置费用结算金额(单位：元)', prop: 'settlementAmount' },
      { label: '处置费点值%', prop: 'settlementAmountRate' },
      { label: '官费(单位：元)', prop: 'officialFees' },
    ]
  }
},
)
const personnel = ref([])
const priorityOption = ref([])
const packageNameOptions = ref([])

//打开弹窗
function opendialog(selectList) {
  reset()
  open.value = true
  personnel.value = selectList
  form.value.userId = selectList.map(item => item.userId);
  proxy.$refs['SelectBoxRef']?.setSelectedList([])
  getInvestorConfigList().then(() => {
    if (selectList.length == 1) {
      getAssetBatchNumsByIdFun({ userId: form.value.userId[0] })
      let packageNameListStr = ''
      let assetRedemptionOrderStr = ''
      selectList.forEach((v, i) => {
        if (i == 0) {
          packageNameListStr = v.assetBatchNums || ''
          assetRedemptionOrderStr = v.assetRedemptionOrder || ''
        } else {
          packageNameListStr += `,${v.assetBatchNums}`
          assetRedemptionOrderStr += `,${v.assetRedemptionOrder}`
        }
      })
      const assetRedemptionOrderList = assetRedemptionOrderStr.split(',')
      let packageNameList = packageNameListStr.split(',')
      form.value.packageNameList = packageNameList
      packageNameList.forEach((v1, i1) => {
        const packageNameInfo = packageNameOptions.value.find(v2 => v2.batchNum == v1)
        if (packageNameInfo) {
          packageNameInfo.radio = assetRedemptionOrderList[i1]
        }
      })
      const newPackageNameList = []
      packageNameOptions.value.forEach(v => {
        if (packageNameList.includes(v.batchNum)) {
          v.disabled = true
          newPackageNameList.push(v.batchNum)
        }
      })

      proxy.$refs['SelectBoxRef']?.setSelectedList(newPackageNameList)
    }
  })
}

// 获取详情
function getAssetBatchNumsByIdFun(data) {
  loading.value = true
  getAssetBatchNumsByIdApi(data).then(res => {
    const { reportDisplayDto } = res.data
    if (res.data.investmentDateDto) {
      res.data.investmentDateDto.forEach(v1 => {
        packageNameOptions.value.forEach(v2 => {
          if (v1.batchNo == v2.batchNum) {
            v2.investmentStartDate = v1.investmentStartDate
          }
        })
      })
    }
    form.value.authorizationDetails = res.data.authorizationDetails
    if (res.data.authorizationDetails == null) {
      form.value.authorizationDetails = '1'
    }
    reportList.value.batchRecoveryRateDto = { ...reportList.value.batchRecoveryRateDto, ...reportDisplayDto.batchRecoveryRateDto }
    reportList.value.disposalOfRecoveredFundsDto = { ...reportList.value.disposalOfRecoveredFundsDto, ...reportDisplayDto.disposalOfRecoveredFundsDto }
    reportList.value.projectManagementDto = { ...reportList.value.projectManagementDto, ...reportDisplayDto.projectManagementDto }
    reportList.value.variousDisposalMethodsDto = { ...reportList.value.variousDisposalMethodsDto, ...reportDisplayDto.variousDisposalMethodsDto }
    reportList.value.investorReturnsDto = { ...reportList.value.investorReturnsDto, ...reportDisplayDto.investorReturnsDto }
    reportList.value.amcRelatedExpensesDto = { ...reportList.value.amcRelatedExpensesDto, ...reportDisplayDto.amcRelatedExpensesDto }
    reportList.value.disposalCostsDto = { ...reportList.value.disposalCostsDto, ...reportDisplayDto.disposalCostsDto }
    reportList.value.assetReportDto = { ...reportList.value.assetReportDto, ...reportDisplayDto.assetReportDto }
  }).finally(() => loading.value = false)
}

// 获取资产包
function getInvestorConfigList() {
  return new Promise((resolve) => {
    gitManageList().then((res) => {
      packageNameOptions.value = res.rows.map(v => ({ ...v, radioOption: priorityOption.value }))
      resolve()
    })
  })

}

//提交
function submit() {
  const reportDisplayDto = {}
  for (const key in reportList.value) {
    if (Object.prototype.hasOwnProperty.call(reportList.value, key)) {
      reportDisplayDto[key] = { children: reportList.value[key].children, }
      reportDisplayDto[key][reportList.value[key].prop] = reportList.value[key][reportList.value[key].prop]
    }
  }
  form.value.reportDisplayDto = reportDisplayDto
  const investmentDateDto = packageListShow.value.map(v => ({ batchNo: v.batchNum, investmentStartDate: v.investmentStartDate }))
  nextTick(() => {
    proxy.$refs["formRef"].validate((valid) => {
      if (valid) {
        // 过滤出在 list1 中存在的 batchNum，并构建新的数组
        const filteredList1 = packageNameOptions.value.filter(item => form.value.packageNameList.includes(item.batchNum));
        // 拼接 packageName 和 batchNum，并用逗号分隔
        const result = filteredList1.map(item => `${item.packageName}(${item.batchNum})`).join(', ');
        // 拼接 packageName 和 batchNum，并用逗号分隔
        const assetRedemptionOrder = String(filteredList1.map(item => item.radio));
        const reqFrom = {
          investmentDateDto,
          assetRedemptionOrder,
          assetBatchNames: result,
          userIds: form.value.userId,
          reportDisplayDto: reportDisplayDto,
          assetBatchNumsList: form.value.packageNameList,
          authorizationDetails: form.value.authorizationDetails,
        }
        loading.value = true;
        updateInvestorConfig(reqFrom).then(() => {
          emit("parentgetList");
          proxy.$modal.msgSuccess("操作成功");
        }).finally((err) => {
          cancel();
          loading.value = false;
        });
      }
    })
  });
}
getDictRedemptionOrderFun()
function getDictRedemptionOrderFun() {
  getDictRedemptionOrderApi().then(res => {
    priorityOption.value = res.data
  })
}

// 选择报表
function handleChangeReport(row, key) {
  reportList.value[key][row.prop] = row[row.prop]
  reportList.value[key].children = reportList.value[key].dataList.map(v => v.prop)
}

//重置
function reset() {
  form.value = {
    packageNameList: [],
    authorizationDetails: '1',
  }
  dataInit()
  proxy.resetForm('formRef');
}

//取消
function cancel() {
  reset()
  open.value = false
}
const packageListShow = computed(() => packageNameOptions.value.filter(v => form.value.packageNameList.includes(v.batchNum)))

function dataInit() {
  for (const key in reportList.value) {
    const info = reportList.value[key]
    info[info.prop] = true
    info.children = info.dataList.map(v => v.prop)
  }
}
defineExpose({
  opendialog
})
</script>

<style scoped lang="scss">
.package-list {
  padding: 0 20px 0 0;
  max-height: 450px;
  overflow: auto;

  .package-item {
    display: grid;
    align-items: center;
    grid-template-columns: 3fr 2fr;
  }
}
</style>