<template>
  <div>
    <div class="caseinfo-wrap">
      <div class="radio-btn">
        <el-radio-group v-model="infotype" @change="tabChange()">
          <el-radio-button label="案件详情"></el-radio-button>
          <el-radio-button label="债权信息"></el-radio-button>
          <el-radio-button label="共债信息"
            >共债信息({{ count }})</el-radio-button
          >
          <el-radio-button label="还款计划"></el-radio-button>
          <el-radio-button label="附加信息"></el-radio-button>
          <el-radio-button label="档案资料"></el-radio-button>
          <el-radio-button label="账户信息"></el-radio-button>
        </el-radio-group>
        <right-toolbar
          v-if="infotype == '共债信息'"
          :columns="jdcolumns"
          :types="[3]"
        ></right-toolbar>
        <right-toolbar
          v-if="infotype == '还款计划'"
          :columns="bpcolumns"
          :types="[3]"
        ></right-toolbar>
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

        <div class="other-info">
          <el-form :inline="true" label-position="left" label-width="72px">
            <el-row>
              <el-col :span="6">
                <el-form-item label="证件类型:">{{
                  infoBase.clientIdType || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="户籍地址:">{{
                  infoBase.registeredAddress || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="出生日期:">{{
                  infoBase.clientBirthday|| "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="UID:">{{
                  infoBase.uid || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="性别:" label-width="45px">{{
                  infoBase.clientSex || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="婚姻状况:">{{
                  infoBase.maritalStatus || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="学历:">{{
                  infoBase.education || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="学位:">{{
                  infoBase.academicDegree || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="就业状态:">{{
                  infoBase.employmentStatus || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="居住状态:">{{
                  infoBase.residentialStatus || "--"
                }}</el-form-item>
              </el-col>
               <el-col :span="6">
                <el-form-item label="家庭地址:">{{
                  infoBase.homeAddress || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="家庭电话:">{{
                  infoBase.homePhone || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="邮箱:" label-width="45px">
                  <div class="form-item-text">
                    {{ infoBase.mailbox || "--" }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="职业:" label-width="45px">{{
                  infoBase.occupation || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="职务:" label-width="45px">{{
                  infoBase.duties || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="职称:" label-width="45px">{{
                  infoBase.title || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="本单位工作起始年份:" label-width="150px">{{
                  infoBase.unitStartYear || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="单位名称:">{{
                  infoBase.placeOfWork || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="单位所属行业:" label-width="100px">{{
                  infoBase.unitIndustry || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="单位详细地址:" label-width="100px">{{
                  infoBase.workingAddress || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="单位所在地邮编:" label-width="120px">{{
                  infoBase.unitPostalCode || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="单位电话:">{{
                  infoBase.unitTelephone || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="居住地邮编:" label-width="100px">{{
                  infoBase.residencePostalCode || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="五级分类：" label-width="100px">{{
                  infoLoan.ycFiveLevel || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="年龄:" label-width="45px">{{
                  infoBase.clientAge || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="QQ:" label-width="45px">{{
                  infoBase.qq || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="微信:" label-width="45px">{{
                  infoBase.weixin || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="居住地址:">{{
                  infoBase.residentialAddress || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="担保人:">
                  <div class="form-item-text">
                    {{ infoBase.securityName || "--" }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="担保人证件类型:" label-width="116px">
                  <div class="form-item-text">
                    {{ infoBase.securityIdType || "--" }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="担保人证件号码:" label-width="116px"
                  ><div class="form-item-text">
                    {{ infoBase.securityIdNum || "--" }}
                  </div></el-form-item
                >
              </el-col>
              <el-col :span="6">
                <el-form-item label="担保人电话:" label-width="86px"
                  ><div class="form-item-text">
                    {{ infoBase.securityPhone || "--" }}
                  </div></el-form-item
                >
              </el-col>
              <!-- <el-col :span="6">
                <el-form-item label="银行卡号:"
                  ><div class="form-item-text">
                    {{ infoBase.bankCardNumber || "--" }}
                  </div></el-form-item
                >
              </el-col>
              <el-col :span="12">
                <el-form-item label="开户行:" label-width="58px">{{
                  infoBase.bankName || "--"
                }}</el-form-item>
              </el-col> -->
              <el-col :span="6">
                <el-form-item label="资产编号:">{{
                  infoBase.assetNo || "--"
                }}</el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>

      <!-- 共债数量 -->
      <div class="joint-count" v-if="infotype == '共债信息' && count > 0">
        共债欠款总额：{{ jointData?.syYhArrearsTotal || 0 }}，欠款总本金：{{
          jointData?.syYhPrincipal || 0
        }}，欠款总利息：{{ jointData?.syYhInterest || 0 }}，欠款总罚息：{{
          jointData?.syDefaultInterest || 0
        }}，欠款总费用：{{ jointData?.syYhFees || 0 }}
      </div>

      <!-- 债权信息 -->
      <div v-show="infotype == '债权信息'">
        <div class="other-info">
          <el-form :inline="true" label-position="left" >
            <el-row>
              <el-col :span="6">
                <el-form-item class="text-blue" label="债权总金额:" label-width="90px">{{
                  infoLoan.entrustMoney || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-blue" label="债权本金:" label-width="75px">{{
                  infoLoan.residualPrincipal || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-blue" label="债权利息:" label-width="75px">{{
                  infoLoan.interestMoney || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-blue" label="基准日逾期天数:" label-width="120px">{{
                  infoLoan.baseOverdueDays || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-blue" label="逾期日期（末次）:" label-width="130px">{{
                  infoLoan.overdueStart || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="本息费合计:" label-width="90px">{{
                  infoLoan.principalInterestTotal || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="息费合计:">{{
                  infoLoan.interestFeesTotal || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="债权费用:" label-width="80px">{{
                  infoLoan.serviceFee || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="银行卡号:"
                  ><div class="form-item-text">
                    {{ infoBase.bankCardNumber || "--" }}
                  </div></el-form-item
                >
              </el-col>
                <el-col :span="6">
                <el-form-item class="text-red" label="最后还款金额:" label-width="100px">{{
                  infoLoan.amountFinalRepayment || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-red" label="减免后应还金额:" label-width="115px">{{
                  infoLoan.amountAfterDeduction || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-red" label="剩余应还本金:" label-width="101px">{{
                  infoLoan.syYhPrincipal || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-red" label="剩余应还利息:" label-width="100px">{{
                  infoLoan.syYhInterest || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-red" label="剩余应还费用:" label-width="100px">{{
                  infoLoan.syYhFees || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-red" label="剩余应还债权金额:" label-width="130px">{{
                  infoLoan.remainingDue || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item class="text-red" label="累计已还:" label-width="80px">{{
                  infoLoan.amountCalledBack || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="合同号:"
                  ><div class="form-item-text">
                    {{ infoLoan.ycContractNo  || "--"}}
                  </div></el-form-item
                >
              </el-col>
              <el-col :span="6">
                <el-form-item label="发卡日期:"
                  ><div class="form-item-text">
                    {{ infoLoan.cardIssuanceDate || "--" }}
                  </div></el-form-item
                >
              </el-col>  
              <el-col :span="6">
                <el-form-item label="每月还款日:" label-width="86px">{{
                  infoLoan.repaymentDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="账单日:">{{
                  infoLoan.statementDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="首次逾期日期:" label-width="100px">{{
                  infoLoan.firstOverdueDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="基准日:" label-width="60px">{{
                  infoLoan.baseDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="统计时点信用额度:" label-width="130px">{{
                  infoLoan.creditLimit || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="末次还款日期:" label-width="101px">{{
                  infoLoan.amountFinalDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="实际逾期天数:" label-width="100px">{{
                  infoLoan.ycOverdueDays || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款金额:">{{
                  infoLoan.loanMoney || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="垫付费用：" label-width="85px">{{
                  infoLoan.ycDisbursement || "--"
                }}</el-form-item>
              </el-col>        
              <el-col :span="6">
                <el-form-item label="借据号:"
                  ><div class="form-item-text">
                    {{ infoLoan.contractNo || "--" }}
                  </div></el-form-item
                >
              </el-col>
              <el-col :span="6">
                <el-form-item label="开户行:" label-width="58px">{{
                  infoBase.bankName || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="币种：" label-width="50px">{{
                  infoLoan.ycCurrencies || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款用途:" label-width="70px">{{
                  infoLoan.ycPurpose || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款利率:" label-width="70px">{{
                  infoLoan.ycLendingRate == null
                    ? "--"
                    : `${infoLoan.ycLendingRate}%`
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="还款渠道:" label-width="70px">{{
                  infoLoan.ycRepaymentMethod || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="诉讼状态：" label-width="70px">{{
                  infoLoan.ycLitigationStatus || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="是否失信被执行人：" label-width="140px">{{
                  infoLoan.ycIsDishonest || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="是否被限制高消费：" label-width="140px">{{
                  infoLoan.ycIsLimitConsumption || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="核销日期:">{{
                  infoLoan.ycWriteDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="罚息利率:">{{
                  infoLoan.ycDefaultRate == null
                    ? "--"
                    : `${infoLoan.ycDefaultRate}%`
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款本金:">{{
                  infoLoan.loanPrincipal || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="每月应还:" label-width="86px">{{
                  infoLoan.repaymentMonthly || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="案件地区:">{{
                  infoLoan.caseRegion || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款期数:">{{
                  infoLoan.loanPeriods || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="已还期数:">{{
                  infoLoan.alreadyPeriods || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="未还期数:">{{
                  infoLoan.notPeriods || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="债权机构:"
                  ><div class="form-item-text">
                    {{ infoLoan.loanInstitution  || "--"}}
                  </div></el-form-item
                >
              </el-col>
              <el-col :span="6">
                <el-form-item label="账期（M1~Mn）:" label-width="125px">{{
                  infoLoan.accountPeriod || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="放款分（支）行:" label-width="120px">{{
                  infoLoan.ycLoanBank || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="业务类型:">{{
                  infoLoan.ycBusinessType || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="产品类型:">{{
                  infoLoan.productType || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="合同金额:">{{
                  infoLoan.ycContractMoney || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款期限:">{{
                  infoLoan.ycLoanTerm || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款发放日:" label-width="88px">{{
                  infoLoan.ycLoanIssuanceDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="贷款到期日:" label-width="88px">{{
                  infoLoan.ycLoanMaturityDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="基准日后还款金额:" label-width="130px">{{
                  infoLoan.ycAbdRepayment || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="基准日后本金还款:" label-width="130px">{{
                  infoLoan.ycAbdPrincipal || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="基准日后利息还款:" label-width="130px">{{
                  infoLoan.ycAbdInterest || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="最近跟进时间:" label-width="100px">{{
                  infoLoan.latestFollowUpTime || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="委案日期:">{{
                  infoLoan.entrustingCaseDate || "--"
                }}</el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="退案日期:">{{
                  infoLoan.returnCaseDate || "--"
                }}</el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>

      <div v-show="infotype == '账户信息'">
      <el-table
        :data="accounts"
        max-height="450"
      >
        <el-table-column
          label="开户行名称"
          prop="bankName"
          key="bankName"
          :width="150"
          align="center"
        />
        <el-table-column
          label="账户名称"
          prop="accountName"
          key="accountName"
          :width="150"
          align="center"
        />
        <el-table-column
          label="开户账户"
          prop="accountNumber"
          key="accountNumber"
          align="center"
        >
          <template #default="scope">
            {{scope.row.accountNumber}} <span class="ml10" @click="setLink(scope.row.accountNumber)"><img src="../../assets/icons/svg/copy-other.svg" /></span>
          </template>
        </el-table-column>
      </el-table>
    </div>

      <!-- 共债信息 -->
      <div v-show="infotype == '共债信息'">
        <el-table :data="jointDebtDataList" max-height="745">
          <el-table-column
            label="案件ID"
            prop="caseId"
            key="caseId"
            min-width="120px"
            v-if="jdcolumns[0].visible"
            align="center"
          >
            <template #default="{ row }">
              <span v-if="route.params.caseId == row.caseId"
                >{{ row.caseId }}(本案)</span
              >
              <router-link
                v-else
                class="text-primary"
                :to="`/assets/caseManage-details/caseDetails/${row.caseId}`"
                >{{ row.caseId }}</router-link
              >
            </template>
          </el-table-column>
          <el-table-column
            label="借据号"
            prop="contractNo"
            key="contractNo"
            v-if="jdcolumns[1].visible"
            align="center"
          />
          <el-table-column
            label="姓名"
            prop="clientName"
            key="clientName"
            v-if="jdcolumns[2].visible"
            align="center"
            :width="120"
          />
          <el-table-column
            label="催收员"
            prop="odvName"
            key="odvName"
            v-if="jdcolumns[3].visible"
            align="center"
          />
          <el-table-column
            label="产品类型"
            prop="productName"
            key="productName"
            v-if="jdcolumns[4].visible"
            align="center"
          />
          <el-table-column
            label="贷款金额（元）"
            prop="loanMoney"
            key="loanMoney"
            v-if="jdcolumns[5].visible"
            width="120px"
            align="center"
          >
            <template #default="{ row }">
              {{ numFilter(row.loanMoney || 0) }}
            </template>
          </el-table-column>
          <el-table-column
            label="逾期天数【账期】"
            prop="overdueDays"
            key="overdueDays"
            v-if="jdcolumns[6].visible"
            width="130px"
            align="center"
          >
            <template #default="scope">
              {{
                `${scope.row.overdueDays}【${scope.row.accountPeriod || "--"}】`
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="债权机构"
            prop="loanInstitution"
            key="loanInstitution"
            v-if="jdcolumns[7].visible"
            align="center"
          />
          <el-table-column
            label="贷款期数 | 已还期数 | 待还期数"
            prop="loanPeriods"
            key="loanPeriods"
            v-if="jdcolumns[8].visible"
            align="center"
            width="205px"
            :show-overflow-tooltip="true"
          >
            <template #default="scope">
              {{
                `${scope.row.loanPeriods || `--`} | ${
                  scope.row.alreadyPeriods || `--`
                } | ${scope.row.notPeriods || `--`}`
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="案件地区"
            prop="caseRegion"
            key="caseRegion"
            v-if="jdcolumns[9].visible"
            align="center"
          />
          <el-table-column
            label="债权总额"
            prop="entrustMoney"
            key="entrustMoney"
            v-if="jdcolumns[10].visible"
            align="center"
          >
            <template #default="{ row }">
              {{ numFilter(row.entrustMoney || 0) }}
            </template>
          </el-table-column>
          <el-table-column
            label="贷款本金"
            prop="loanPrincipal"
            key="loanPrincipal"
            v-if="jdcolumns[11].visible"
            align="center"
          >
            <template #default="{ row }">
              {{ numFilter(row.loanPrincipal || 0) }}
            </template>
          </el-table-column>
          <el-table-column
            label="不良利息余额"
            prop="interestMoney"
            key="interestMoney"
            v-if="jdcolumns[12].visible"
            align="center"
          >
            <template #default="{ row }">
              {{ numFilter(row.interestMoney || 0) }}
            </template>
          </el-table-column>
          <!-- <el-table-column
          label="借款日期"
          prop="loanDate"
          key="loanDate"
          v-if="jdcolumns[13].visible"
          align="center"
          :show-overflow-tooltip="true"
        /> -->
          <el-table-column
            label="逾期开始时间"
            prop="overdueStart"
            key="overdueStart"
            v-if="jdcolumns[14].visible"
            align="center"
            :show-overflow-tooltip="true"
            width="110px"
          />
        </el-table>
      </div>

      <!-- 还款计划 -->
      <div v-show="infotype == '还款计划'">
        <el-row class="mt10 mb10">
          <el-date-picker
              v-model="replyPlanForm.yhDate"
              value-format="YYYY-MM-DD"
              type="date"
              placeholder="请选择还款计划日期"
              style="width: auto"
              :disabled-date="(time) => {return time.getTime() >= Date.now()}"
            />
          <el-button
            type="primary"
            class="ml10"
            @click="exportRepayPlan"
            >导出
          </el-button>
        </el-row>
        <el-table
          :data="infoPlanData"
          :default-sort="{ prop: 'hkPeriodsNumber' }"
          @sort-change="getSortChange"
          max-height="440"
        >
          <!-- <el-table-column label="序号" prop="orderNumber" width="50px" align="center" /> -->
          <el-table-column
            label="还款期数"
            prop="hkPeriodsNumber"
            key="hkPeriodsNumber"
            v-if="bpcolumns[0].visible"
            :width="100"
            sortable="custom"
            align="center"
          />
          <el-table-column
            label="应还日期"
            prop="yhDate"
            key="yhDate"
            v-if="bpcolumns[1].visible"
            :width="120"
            align="center"
          />
          <el-table-column
            label="应还本金"
            prop="jhYhPrincipal"
            key="jhYhPrincipal"
            v-if="bpcolumns[2].visible"
            :width="120"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.jhYhPrincipal != null
                  ? numFilter(row.jhYhPrincipal || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="应还利息"
            prop="jhYhInterest"
            key="jhYhInterest"
            v-if="bpcolumns[3].visible"
            :width="100"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.jhYhInterest != null ? numFilter(row.jhYhInterest || 0) : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="应还罚息"
            prop="syYhSurplusInterest"
            key="syYhSurplusInterest"
            v-if="bpcolumns[4].visible"
            :width="100"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.syYhSurplusInterest != null
                  ? numFilter(row.syYhSurplusInterest || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余应还金额"
            prop="syYhMoney"
            key="syYhMoney"
            :width="120"
            v-if="bpcolumns[5].visible"
            align="center"
          >
            <template #default="{ row }">
              {{ row.syYhMoney != null ? numFilter(row.syYhMoney || 0) : "" }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余应还本金"
            prop="syYhPrincipal"
            key="syYhPrincipal"
            v-if="bpcolumns[6].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.syYhPrincipal != null
                  ? numFilter(row.syYhPrincipal || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余应还利息"
            prop="syYhInterest"
            key="syYhInterest"
            v-if="bpcolumns[7].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.syYhInterest != null ? numFilter(row.syYhInterest || 0) : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="已偿还咨询费"
            prop="ychAdvice"
            key="ychAdvice"
            v-if="bpcolumns[8].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.ychAdvice != null
                  ? numFilter(row.ychAdvice || 0)
                  : ""
              }}
            </template>
          </el-table-column>
           <el-table-column
            label="已偿还还担保费"
            prop="ychGuarantee"
            key="ychGuarantee"
            v-if="bpcolumns[9].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.ychGuarantee != null
                  ? numFilter(row.ychGuarantee || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余应还咨询费"
            prop="syYhAdvice"
            key="syYhAdvice"
            v-if="bpcolumns[10].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.syYhAdvice != null
                  ? numFilter(row.syYhAdvice || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余应还担保费"
            prop="syYhGuarantee"
            key="syYhGuarantee"
            v-if="bpcolumns[11].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.syYhGuarantee != null
                  ? numFilter(row.syYhGuarantee || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="计划应还咨询费"
            prop="jhYhAdvice"
            key="jhYhAdvice"
            v-if="bpcolumns[12].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.jhYhAdvice != null
                  ? numFilter(row.jhYhAdvice || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="计划应还担保费"
            prop="jhYhGuarantee"
            key="jhYhGuarantee"
            v-if="bpcolumns[13].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.jhYhGuarantee != null
                  ? numFilter(row.jhYhGuarantee || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余应还罚息"
            prop="syYhPenaltyInterest"
            key="syYhPenaltyInterest"
            v-if="bpcolumns[14].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.syYhPenaltyInterest != null
                  ? numFilter(row.syYhPenaltyInterest || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <!-- <el-table-column
            label="剩余应还违约金"
            prop="syYhWyj"
            key="syYhWyj"
            v-if="bpcolumns[10].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{ row.syYhWyj != null ? numFilter(row.syYhWyj || 0) : "" }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余应还滞纳金"
            prop="syYhLateFee"
            key="syYhLateFee"
            v-if="bpcolumns[11].visible"
            :width="130"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.syYhLateFee != null ? numFilter(row.syYhLateFee || 0) : ""
              }}
            </template>
          </el-table-column> -->
          <el-table-column
            label="实还本金"
            prop="ychPrincipal"
            key="ychPrincipal"
            v-if="bpcolumns[15].visible"
            :width="100"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.ychPrincipal != null ? numFilter(row.ychPrincipal || 0) : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="实还利息"
            prop="ychInterest"
            key="ychInterest"
            v-if="bpcolumns[16].visible"
            :width="100"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.ychInterest != null ? numFilter(row.ychInterest || 0) : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="实还罚息"
            prop="ychPenaltyInterest"
            key="ychPenaltyInterest"
            v-if="bpcolumns[17].visible"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.ychPenaltyInterest != null
                  ? numFilter(row.ychPenaltyInterest || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <!-- <el-table-column
            label="实还复利"
            prop="ychCompoundInterest"
            key="ychCompoundInterest"
            v-if="bpcolumns[15].visible"
            align="center"
          >
            <template #default="{ row }">
              {{
                row.ychCompoundInterest != null
                  ? numFilter(row.ychCompoundInterest || 0)
                  : ""
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="实还滞纳金"
            prop="ychLateFee"
            key="ychLateFee"
            v-if="bpcolumns[16].visible"
            :width="100"
            align="center"
          >
            <template #default="{ row }">
              {{ row.ychLateFee != null ? numFilter(row.ychLateFee || 0) : "" }}
            </template>
          </el-table-column>
          <el-table-column
            label="实还违约金"
            prop="ychWyj"
            key="ychWyj"
            v-if="bpcolumns[17].visible"
            :width="100"
            align="center"
          >
            <template #default="{ row }">
              {{ row.ychWyj != null ? numFilter(row.ychWyj || 0) : "" }}
            </template>
          </el-table-column> -->
          <el-table-column
            label="实还金额"
            prop="ychMoney"
            key="ychMoney"
            v-if="bpcolumns[18].visible"
            align="center"
          >
            <template #default="{ row }">
              {{ row.ychMoney != null ? numFilter(row.ychMoney || 0) : "" }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 附加信息 -->
      <div v-show="infotype == '附加信息'">
        <div class="other-info">
          <el-form :inline="true" label-position="left">
            <el-row :gutter="10">
              <el-col :span="12" v-for="item in infoExtras" :key="item.id">
                <el-form-item
                  :label="`${item.extraName}:`"
                  label-width="auto"
                  >{{ item.extraValue || "--" }}</el-form-item
                >
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>

      <!-- 档案资料 -->
      <div v-show="infotype == '档案资料'">
        <el-table :data="dataManageList">
          <el-table-column
            label="档案名称"
            prop="firstName"
            key="firstName"
            align="center"
          />
          <el-table-column
            label="上传用户"
            prop="founder"
            key="founder"
            align="center"
          />
          <el-table-column
            label="上传时间"
            prop="creationTime"
            key="creationTime"
            align="center"
          />
          <el-table-column label="操作" align="center">
            <template #default="scope">
              <div>
                <el-button
                  type="primary"
                  link
                  @click="handlePreview(scope.row)"
                >
                  预览
                </el-button>
                <el-button type="primary" link @click="toDownLoad(scope.row)">
                  下载
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <pagination
      v-if="['共债信息', '还款计划', '档案资料'].includes(infotype)"
      v-show="total > 10"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <el-dialog
      title="预览"
      v-loading="loading"
      v-model="open"
      width="70vw"
      :before-close="cancel"
    >
      <iframe class="iframe" :src="iframeSrc"></iframe>
    </el-dialog>
  </div>
</template>

<script setup>
import { numFilter } from "@/utils/common";
import Base64 from "@/utils/base64.js";
import { getToken } from "@/utils/auth";
const { proxy } = getCurrentInstance();
import {
  selectRepaymentPlan,
  selectQueryJointDebt,
  selectQueryAmountMoney,
  getArchivalList,
  getFileOnlinePreviewHost,
} from "@/api/details/details";

const route = useRoute();
const props = defineProps({
  caseId: {
    //案件ID
    type: String,
    default: "0",
  },
  infoBase: {
    //案件详情信息
    type: Object,
    default: {},
  },
  infoLoan: {
    //债权信息
    type: Object,
    default: {},
  },
  jointDebtData: {
    //共债信息
    type: Array,
    default: [],
  },
  infoPlan: {
    //还款计划
    type: Object,
    default: [],
  },
  infoExtras: {
    //附加信息
    type: Array,
    default: [],
  },
  accounts:{
    //账户信息
    type: Array,
    default: []
  },
  count: {
    type: Number,
    default: 0,
  },
});
const infotype = ref("案件详情");
const open = ref(false);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const iframeSrc = ref(undefined);
const sortOrder = ref(1);
const total = ref(0);
//共债总数
const jointData = ref({
  syYhArrearsTotal: 0,
  syYhPrincipal: 0,
  syYhInterest: 0,
  syYhFees: 0,
  syDefaultInterest: 0,
});
const replyPlanForm = ref({
  caseId:props.caseId,
  yhDate:undefined
})

//响应式props
const infoPlanData = ref(props.infoPlan);
const jointDebtDataList = ref(props.jointDebtData);
const dataManageList = ref([]);

const jdcolumns = ref([
  { key: 0, label: `案件ID`, visible: true },
  { key: 1, label: `合同编号`, visible: true },
  { key: 2, label: `姓名`, visible: true },
  { key: 3, label: `催收员`, visible: true },
  { key: 4, label: `产品类型`, visible: true },
  { key: 5, label: `产品类型`, visible: true },
  // { key: 6, label: `债权金额（元）`, visible: true },
  { key: 7, label: `逾期天数【账期】`, visible: true },
  { key: 8, label: `债权机构`, visible: true },
  { key: 9, label: `贷款期数 | 已还期数 | 待还期数`, visible: true },
  { key: 10, label: `案件地区`, visible: true },
  { key: 11, label: `债权总金额`, visible: true },
  { key: 12, label: `债权本金`, visible: true },
  { key: 13, label: `债权利息`, visible: true },
  { key: 14, label: `借款日期`, visible: true },
  { key: 15, label: `逾期日期（末次）`, visible: true },
]);

const bpcolumns = ref([
  { key: 0, label: `还款期数`, visible: true },
  { key: 1, label: `应还日期`, visible: true },
  { key: 2, label: `应还本金`, visible: true },
  { key: 3, label: `应还利息`, visible: true },
  { key: 4, label: `应还罚息`, visible: true },
  { key: 5, label: `剩余应还金额`, visible: true },
  { key: 6, label: `剩余应还本金`, visible: true },
  { key: 7, label: `剩余应还利息`, visible: true },
  { key: 8, label: `已偿还咨询费`, visible: true },
  { key: 9, label: `已偿还还担保费`, visible: true },
  { key: 10, label: `剩余应还咨询费`, visible: true },
  { key: 11, label: `剩余应还担保费`, visible: true },
  { key: 12, label: `计划应还咨询费`, visible: true },
  { key: 13, label: `计划应还担保费`, visible: true },
  { key: 14, label: `剩余应还罚息`, visible: true },
  { key: 15, label: `实还本金`, visible: true },
  { key: 16, label: `实还利息`, visible: true },
  { key: 17, label: `实还罚息`, visible: true },
  { key: 18, label: `实还金额`, visible: true },
]);

//获取获取数据
function getList() {
  if (infotype.value == "共债信息") {
    getJointDebt();
  } else if (infotype.value == "还款计划") {
    getSortChange();
  } else {
    getDataManage();
  }
}

//获取欠款总额
function getJointCount() {
  let req = {
    caseId: props.caseId,
  };
  selectQueryAmountMoney(req)
    .then((res) => {
      jointData.value = res.data;
    })
    .catch(() => {});
}

//点击复制
function setLink(text) {
  proxy.copyUrl(text);
  proxy.$modal.msgSuccess("复制成功！");
}


//获取共债信息
function getJointDebt() {
  let req = {
    caseId: props.caseId,
    pageNum: queryParams.value.pageNum,
    pageSize: queryParams.value.pageSize,
  };
  selectQueryJointDebt(req)
    .then((res) => {
      jointDebtDataList.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {});
}

//获取资产
function getDataManage() {
  let req = {
    caseId: props.caseId,
    pageNum: queryParams.value.pageNum,
    pageSize: queryParams.value.pageSize,
  };
  getArchivalList(req)
    .then((res) => {
      dataManageList.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {});
}

//排序判断
function getSortChange(sortData) {
  if (sortData) {
    sortOrder.value = sortData.order == "ascending" ? 1 : 2;
  }
  let req = {
    pageNum: queryParams.value.pageNum,
    pageSize: queryParams.value.pageSize,
    caseId: props.caseId,
    sortOrder: sortData ? sortData.order == "ascending" ? 1 : 2 : sortOrder.value,
  };
  selectRepaymentPlan(req)
    .then((res) => {
      infoPlanData.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {});
}

//tab却换
function tabChange() {
  queryParams.value.pageNum = 1;
  if (infotype.value == "共债信息") {
    getJointCount();
    getJointDebt();
  } else if (infotype.value == "还款计划") {
    getSortChange();
  } else if (infotype.value == "档案资料") {
    getDataManage();
  }
}

//导出还款计划
function exportRepayPlan(){
  let req = JSON.parse(JSON.stringify(replyPlanForm.value))
  proxy.downloadforjson("/caseManage/management/retrieval/exportData", req, `${props.caseId}还款计划表.xlsx`);
}

// 预览
function handlePreview(row) {
  getFileOnlinePreviewHost().then((res) => {
    const originUrl = `${import.meta.env.VITE_APP_FILE_URL }caseManage/management/retrieval/getArchivalFile`
    const pointIndex = row.firstName.lastIndexOf('.')
    const fliedFormat = row.firstName.substring(pointIndex)
    const url = `${originUrl}?id=${row.id}&Authorization=${getToken()}&fullfilename=${+new Date()}${fliedFormat}`;
    iframeSrc.value = `${res.data}onlinePreview?url=${encodeURIComponent(Base64.encode(url))}`;
    open.value = true;
  });
}

// 关闭弹窗
function cancel() {
  open.value = false;
}

//下载文件
function toDownLoad(row) {
  let req = { id: row.id, };
  proxy.download( "/caseManage/management/retrieval/getArchivalFile", req, row.firstName );
}
</script>

<style lang="scss" scoped>
.radio-btn {
  position: relative;
  padding: 20px;
  border-bottom: 1px solid rgba(171, 186, 223, 0.1);
}
.case-info {
  .other-info {
    min-height: 60px;
  }
}
.text-blue {
  color: #1a9bff !important;
  font-weight: 700;
  :deep(.el-form-item__label) {
    font-weight: 700;
    color: #1a9bff !important;
  }
}
.text-red {
  color: #ff1e10 !important;
  font-weight: 700;
  :deep(.el-form-item__label) {
    font-weight: 700;
    color: #ff1e10 !important;
  }
}
.man-info.flex-wrap {
  padding: 20px;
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
.form-item-text {
  width: 100%;
  word-wrap: break-word;
  line-height: 20px;
  padding-right: 5px;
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
.joint-count {
  padding: 20px 25px;
  color: #ff1e10;
  font-size: 15px;
}
.iframe {
  min-height: 65vh;
  width: 100%;
}
:deep(.other-info .el-form-item__label){
  padding: 0 8px 0 0 !important; 
}
</style>
