<template>
  <div class="caseinfo-wrap">
    <div class="radio-btn">
      <el-radio-group v-model="infotype">
        <el-radio-button label="案件详情"></el-radio-button>
        <el-radio-button label="债权信息"></el-radio-button>
        <el-radio-button label="共债信息">共债信息({{ count }})</el-radio-button>
        <!-- <el-radio-button label="还款计划"></el-radio-button> -->
        <el-radio-button label="附加信息"></el-radio-button>
        <el-radio-button label="档案资料"></el-radio-button>
        <el-radio-button label="账户信息" v-if="detailsData.caseExAcctFlag == 1 || detailsData.caseExAcctFlag == 3"></el-radio-button>
        <el-radio-button label="1对1专属还款账户" v-if="detailsData.caseExAcctFlag == 2 || detailsData.caseExAcctFlag == 3"></el-radio-button>
      </el-radio-group>
    </div>

    <!-- 案件详情 -->
    <div class="case-info" v-show="infotype == '案件详情'">
      <div class="man-info flex-wrap">
        <div class="flex-wrap-item">
          <div>{{ infoBase.clientName || "--" }}</div>
          <div class="text">{{ infoBase.clientPhone || "--" }}</div>
        </div>
        <div class="flex-wrap-item">
          <div>证件号码</div>
          <div class="text">{{ infoBase.clientIdNum || "--" }}</div>
        </div>
        <div class="flex-wrap-item">
          <div>减免状态</div>
          <div class="text">{{ infoBase.reductionState || "--" }}</div>
        </div>
        <div class="flex-wrap-item">
          <div>当前跟进状态</div>
          <div class="text">{{ infoBase.followUpState || "--" }}</div>
        </div>
      </div>
      <formCom :form="infoBase" :form2="infoLoan" :formList="infoBaseList" />
    </div>
    <!-- 债权信息 -->
    <formCom v-if="infotype == '债权信息'" :form="infoLoan" :form2="infoBase" :formList="infoLoanList" />

    <accountInfo v-if="infotype == '账户信息'" :dataList="accounts" />

    <!-- 1对1专属还款账户 -->
    <exclusiveAccount v-if="infotype == '1对1专属还款账户'" :caseId="caseId" />

    <!-- 共债信息 -->
    <coobligationInfo v-if="infotype == '共债信息'" :count="count" />

    <!-- 还款计划 -->
    <repaymentPlan v-if="infotype == '还款计划'" />

    <!-- 附加信息 -->
    <div v-if="infotype == '附加信息'">
      <div class="other-info">
        <el-form :inline="true" label-position="left">
          <el-row :gutter="10">
            <el-col :span="12" v-for="item in infoExtras" :key="item.id">
              <el-form-item :label="`${item.extraName}:`" label-width="auto">
                {{ item.extraValue || "--" }}
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
    <!-- 档案资料 -->
    <fileData v-if="infotype == '档案资料'" />
    <img v-if="props.imgFor && props.imgFor()" class="status-img" :src="props.imgFor && props.imgFor()" alt="">
  </div>
</template>

<script setup>
import formCom from './components/formCom'
import fileData from './tableCom/fileData';
import exclusiveAccount from './tableCom/exclusiveAccount';
import accountInfo from './tableCom/accountInfo';
import repaymentPlan from './tableCom/repaymentPlan';
import coobligationInfo from './tableCom/coobligationInfo';
const { proxy } = getCurrentInstance();
const route = useRoute()
const props = defineProps({
  //案件ID
  caseId: { type: String, default: "0", },
  //案件详情信息
  infoBase: { type: Object, default: {}, },
  //债权信息
  infoLoan: { type: Object, default: {}, },
  //共债信息
  jointDebtData: { type: Array, default: [], },
  //还款计划
  infoPlan: { type: Object, default: [], },
  //附加信息
  infoExtras: { type: Array, default: [], },
  //账户信息
  accounts: { type: Array, default: [] },
  imgFor: { type: Function, },
  count: { type: Number, default: 0, },
  //案件详情信息
  detailsData: { type: Object, default: {}, },
});
const infotype = ref("案件详情");
const infoBaseList = ref([
  { code: "clientIdType", info: "证件类型" },
  { code: "registeredAddress", info: "户籍地址" },
  { code: "registeredAddressCourt", info: "户籍地法院" },
  { code: "clientBirthday", info: "出生日期" },
  { code: "clientSex", info: "性别" },
  { code: "maritalStatus", info: "婚姻状况" },
  { code: "education", info: "学历" },
  { code: "academicDegree", info: "学位" },
  { code: "employmentStatus", info: "就业状态" },
  { code: "residentialStatus", info: "居住状态" },
  { code: "homeAddress", info: "家庭地址" },
  { code: "homePhone", info: "家庭电话" },
  { code: "mailbox", info: "邮箱" },
  { code: "occupation", info: "职业" },
  { code: "duties", info: "职务" },
  { code: "title", info: "职称" },
  { code: "unitStartYear", info: "本单位工作起始年份" },
  { code: "placeOfWork", info: "单位名称" },
  { code: "unitIndustry", info: "单位所属行业" },
  { code: "workingAddress", info: "单位详细地址" },
  { code: "workingAddressCourt", info: "单位法院" },
  { code: "unitPostalCode", info: "单位所在地邮编" },
  { code: "unitTelephone", info: "单位电话" },
  { code: "residencePostalCode", info: "居住地邮编" },
  { code: "ycFiveLevel", isVal: true, info: "五级分类" },
  { code: "clientAge", info: "年龄" },
  { code: "qq", info: "QQ" },
  { code: "weixin", info: "微信" },
  { code: "residentialAddress", info: "居住地址" },
  { code: "securityName", info: "担保人" },
  { code: "securityIdType", info: "担保人证件类型" },
  { code: "securityIdNum", info: "担保人证件号码" },
  { code: "securityPhone", info: "担保人电话" },
  { code: "assetNo", info: "资产编号" }
])
const infoLoanList = ref([
  { code: "entrustMoney", info: "债权总金额", isNum: true, class: 'text-blue' },
  { code: "residualPrincipal", info: "债权本金", isNum: true, class: 'text-blue' },
  { code: "interestMoney", info: "债权利息", isNum: true, class: 'text-blue' },
  { code: "baseOverdueDays", info: "基准日逾期天数", class: 'text-blue' },
  { code: "overdueStart", info: "逾期日期（末次）", class: 'text-blue' },
  { code: "principalInterestTotal", info: "本息费合计", isNum: true, },
  { code: "interestFeesTotal", info: "息费合计", isNum: true, },
  { code: "serviceFee", info: "债权费用", isNum: true, },
  { code: "bankCardNumber", info: "银行卡号", isVal: true },
  { code: "yhDebtAmount", info: "委托金额", isNum: true, class: 'text-red',tipMsg:'债转后应还的所有金额' },
  { code: "amountFinalRepayment", info: "最后还款金额", isNum: true, class: 'text-red' },
  { code: "amountAfterDeduction", info: "减免后应还金额", isNum: true, class: 'text-red' },
  { code: "syYhPrincipal", info: "剩余应还本金", isNum: true, class: 'text-red' },
  { code: "syYhInterest", info: "剩余应还利息", isNum: true, class: 'text-red' },
  { code: "syYhFees", info: "剩余应还费用", isNum: true, class: 'text-red' },
  { code: "remainingDue", info: "剩余应还债权金额", isNum: true, class: 'text-red' },
  { code: "amountCalledBack", info: "债转后累计已还", isNum: true, class: 'text-red' },
  { code: "ycContractNo", info: "合同号", },
  { code: "cardIssuanceDate", info: "发卡日期", },
  { code: "repaymentDate", info: "每月还款日", },
  { code: "statementDate", info: "账单日", },
  { code: "firstOverdueDate", info: "首次逾期日期", },
  { code: "baseDate", info: "基准日", },
  { code: "creditLimit", info: "统计时点信用额度", isNum: true, },
  { code: "amountFinalDate", info: "末次还款日期", },
  { code: "ycOverdueDays", info: "实际逾期天数", },
  { code: "loanMoney", info: "贷款金额", isNum: true, },
  { code: "ycDisbursement", info: "垫付费用", },
  { code: "contractNo", info: "借据号", },
  { code: "bankName", info: "开户行", isVal: true },
  { code: "ycCurrencies", info: "币种：", },
  { code: "ycPurpose", info: "贷款用途", },
  { code: "ycLendingRate", info: "贷款利率", isPercent: true },
  { code: "ycRepaymentMethod", info: "还款渠道", },
  { code: "ycLitigationStatus", info: "诉讼状态：", },
  { code: "ycIsDishonest", info: "是否失信被执行人：", },
  { code: "ycIsLimitConsumption", info: "是否被限制高消费：", },
  { code: "ycWriteDate", info: "核销日期", },
  { code: "ycDefaultRate", info: "罚息利率", },
  { code: "loanPrincipal", info: "贷款本金", isNum: true, },
  { code: "repaymentMonthly", info: "每月应还", isNum: true, },
  { code: "caseRegion", info: "案件地区", },
  { code: "loanPeriods", info: "贷款期数", },
  { code: "alreadyPeriods", info: "已还期数", },
  { code: "notPeriods", info: "未还期数", },
  { code: "loanInstitution", info: "债权机构", },
  { code: "accountPeriod", info: "账期(M1~Mn)", },
  { code: "ycLoanBank", info: "放款分（支）行", },
  { code: "ycBusinessType", info: "业务类型", },
  { code: "productType", info: "产品类型", },
  { code: "ycContractMoney", info: "合同金额", isNum: true, },
  { code: "ycLoanTerm", info: "贷款期限", },
  { code: "ycLoanIssuanceDate", info: "贷款发放日", },
  { code: "ycLoanMaturityDate", info: "贷款到期日", },
  { code: "ycAbdRepayment", info: "基准日后还款金额", isNum: true, },
  { code: "ycAbdPrincipal", info: "基准日后本金还款", isNum: true, },
  { code: "ycAbdInterest", info: "基准日后利息还款", isNum: true, },
  { code: "latestFollowUpTime", info: "最近跟进时间", },
  { code: "entrustingCaseDate", info: "委案日期", },
  { code: "returnCaseDate", info: "退案日期", }
])
</script>

<style lang="scss" scoped>
.caseinfo-wrap {
  position: relative;

  .status-img {
    position: absolute;
    top: 0;
    right: 20px;
    width: 114px;
  }
}

.radio-btn {
  position: relative;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(171, 186, 223, 0.1);
}

.case-info {
  .other-info {
    min-height: 60px;
  }
}

.man-info.flex-wrap {
  padding: 15px 20px;
  border-bottom: 1px solid rgba(171, 186, 223, 0.1);

  .flex-wrap-item {
    padding: 0 20px;
    border-right: 1px solid rgba(171, 186, 223, 0.1);
    font-size: 14px;

    .text {
      color: #888888;
    }
  }

  .flex-wrap-item:first-child {
    padding-left: 0;
  }

  .flex-wrap-item:last-child {
    padding-right: 0;
  }
}

.other-info {
  padding: 20px;
  min-height: 60px;
}

.other-info :deep(.el-form-item--default) {
  margin-bottom: 0px;
}


:deep(.top-right-btn) {
  top: 20px;
  right: 20px;
}

:deep(.el-pagination) {
  position: unset;
  float: right;
  margin-top: -20px;
}


:deep(.other-info .el-form-item__label) {
  padding: 0 8px 0 0 !important;
}
</style>
