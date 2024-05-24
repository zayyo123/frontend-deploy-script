<template>
  <div class="app-container">
    <el-row :gutter="20" style="height: 100%">
      <el-col :span="4" :xs="24">
        <div class="head-container">
          <div
            class="layout-item"
            :class="{ active: index == isActive }"
            v-for="(item, index) in layList"
            :key="index"
            @click="toHandleUrage(item.id, index)"
          >
            {{ item.title }}
          </div>
          <div v-if="ReportData.appraiserId == 2">
             <div
              class="layout-item"
              :class="{ active: item.code == isActive }"
              v-for="(item, index) in layBanList"
              :key="index"
              @click="toHandleUrage(item.id, index)"
            >
              {{ item.title }}
            </div>
          </div>
           <div
              class="layout-item"
              :class="{ active: 17 == isActive }"
              @click="toHandleUrage('.asset-over', 17)"
            >
             资产综述
             
            </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24" style="height: 100%">
        <div class="submit-box">
          <div class="foot-button">
            <el-button @click="toBack">返回</el-button>
            <el-button type="primary" :loading="subloading" 
            @click="exportExcel"
              >导出Excel文件</el-button
            >
             <el-button type="primary" :loading="subloading"
            @click="downloadEva"
              >预览PDF文件</el-button
            >
          </div>
        </div>
         <div class="view-box" id="tplReaults">
             <!-- 债权证据链完整性评估 -->
             <viewDetail :exType="ReportData.appraiserId"  />
             <!-- 综合数据评估 -->
             <dataEvaluation :exType="ReportData.appraiserId"  />
             <!-- 群像社会属性 -->
             <groupImage   />
             <!-- 多头借贷属性 -->
             <longBorrowing />
             <!-- 地区分布 -->
             <areaDistribution  />
             <!-- 年龄评估 -->
             <ageAssess  />
             <!-- 性别评估 -->
             <sexAssest  />
             <!-- 实际逾期天数占比评估 -->
             <overdueDays />
             <!-- 资产规模 -->
             <assetSize />
             <!-- 放款金额分布 -->
             <loanAmount  />
             <!-- 账龄分布 -->
             <accountAge  />
             <!-- 放贷时间分布 -->
             <lendingTime  />
             <!-- 贷款期数分布 -->
             <loanPeriod  />
            <!-- 抵押情况 -->
            <Mortgage  v-if="ReportData.appraiserId == 2" ></Mortgage>
            <!-- 担保情况 -->
            <Guarantee  v-if="ReportData.appraiserId == 2" ></Guarantee>
            <!-- 诉讼情况 -->
            <Litigation  v-if="ReportData.appraiserId == 2" ></Litigation>
            <!-- 信用卡额度分析 -->
            <CreditCard  v-if="ReportData.appraiserId == 2" ></CreditCard>
            <!-- 资产综述 -->
            <assetOverview />
         </div>
      </el-col>
    </el-row>
    <!-- 下载评估表 -->
    <exportDialog ref="exportDialogRef" />
  </div>
</template>
<script setup name="ViewEvaluation">
import viewDetail from "./../components/viewTplResults/ViewDetail.vue";
import dataEvaluation from "./../components/viewTplResults/DataEvaluation.vue";
import groupImage from "./../components/viewTplResults/GroupImage.vue";
import longBorrowing from "./../components/viewTplResults/LongBorrowing.vue";
import areaDistribution from "./../components/viewTplResults/AreaDistribution.vue";
import ageAssess from "./../components/viewTplResults/AgeAssess.vue";
import sexAssest from "./../components/viewTplResults/SexAssest.vue";
import overdueDays from "./../components/viewTplResults/OverdueDays.vue";
import assetSize from "./../components/viewTplResults/AssetSize.vue";
import loanAmount from "./../components/viewTplResults/LoanAmount.vue";
import accountAge from "./../components/viewTplResults/AccountAge.vue";
import lendingTime from "./../components/viewTplResults/LendingTime.vue";
import LoanPeriod from "./../components/viewTplResults/LoanPeriod.vue";
import Litigation from "./../components/viewTplResults/Litigation.vue";
import Mortgage from "./../components/viewTplResults/Mortgage.vue"; 
import Guarantee from "./../components/viewTplResults/Guarantee.vue"; 
import CreditCard from "./../components/viewTplResults/CreditCard.vue";
import assetOverview from "./../components/viewTplResults/AssetOver.vue";   
import exportDialog from "./../dialog/exportDialog.vue";
//查询信息
import { selectEvaluationRecord } from "@/api/assessment/assessment";
//全局数据
const { proxy } = getCurrentInstance();

//路由信息
const router = useRouter();
const route = useRoute();
//表格信息
const ReportData = ref({});
const subloading = ref(false)
//导航设置
const layList = ref([
  { id: ".view-right", title: "债权证据链完整性评估" },
  { id: ".data-evaluation", title: "综合数据评估" },
  { id: ".group-image", title: "群像社会属性" },
  { id: ".long-borrowing", title: "多头借贷属性" },
  { id: ".area-distribution", title: "地区分布" },
  { id: ".age-assess", title: "年龄评估" },
  { id: ".sex-assest", title: "性别评估" },
  { id: ".over-due-days", title: "实际逾期天数分布" },
  { id: ".asset-size", title: "资产规模分布" },
  { id: ".loan-amount", title: "放款金额分布" },
  { id: ".account-age", title: "账龄分布" },
  { id: ".lending-time", title: "放贷时间分布" },
  { id: ".Loan-period", title: "贷款期数分布" }
]);
const layBanList = ref([
  { id: ".litigation", title: "诉讼情况（银行类）" ,code:13},
  { id: ".guarantee", title: "担保情况（银行类）" ,code:14},
  { id: ".mortgage", title: "抵押情况（银行类）" ,code:15},
  { id: ".credit-card", title: "信用卡额度分析(银行类)" ,code:16},
])
//选中
const isActive = ref(0);

//获取列表
function getList(){
    let req = {
        id:route.params.id,
    }
   selectEvaluationRecord(req)
    .then((res) => {
      ReportData.value = res.rows[0];
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();
//跳转锚点
function toHandleUrage(id, index) {
  isActive.value = index;
  document
    .querySelector(id)
    .scrollIntoView({ behavior: "auto", block: "start", inline: "nearest" });
}


//导出excal
function exportExcel(){
  proxy.download("/caseManage/appraisal/exportExcel", { recordId:ReportData.value.id}, `tpl_资产评估数据.xlsx`);
}

//下载评估表
function downloadEva(){
    proxy.$refs['exportDialogRef'].opendialog(ReportData.value.id,ReportData.value.appraiserId,'预览PDF文件')
}

//返回
const toBack = () => {
  const obj = { path: "/assessment/assessment" };
  proxy.$tab.closeOpenPage(obj);
};
</script>
<style lang="scss" scoped>
.layout-item {
  width: 100%;
  height: 45px;
  text-align: center;
  line-height: 45px;
  background-color: #fff;
  border: 2px solid #fff;
  color: #333;
  cursor: pointer;
}
.layout-item:hover {
  background-color: #e5f0ff;
}
.active {
  background-color: #e5f0ff;
}
.submit-box {
  padding: 10px 20px;
  border: 1px solid #ddd;
  box-shadow: 0px 0px 1px rgb(0 0 0 / 35%);
  .foot-button {
    text-align: right;
  }
}
.view-box {
  height: 100%;
  flex: 1;
  padding: 20px 50px;
  background-color: rgb(240, 240, 240);
  max-height: 750px;
  overflow: auto;
}
</style>
