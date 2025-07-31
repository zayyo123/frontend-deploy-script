<template>
 <div class="handle" :class="fixedTop >= 60?'t-0':''">
        <el-button @click="onBack">返回上一页</el-button>
        <el-button type="warning" plain @click="ExportSavePdf(ReportData.assetName,nowTime)">导出PDF文件</el-button>
    </div>
    <div class='view-right'>
        <div id="pdfCentent">
            <div class="title">{{ReportData.assetName}}资产评估结果</div>
            <div class="wrap" v-if="true">
                 <div class="name">一、债权证据链完整性</div>
                <!-- 债权证据链完整度情况分析 End -->
                <viewDetail :viewReport="1" :exType="ReportData.appraiserId"  />
                <!-- 资产维度分析 End -->
                    <!-- 综合数据评估 -->
                <dataEvaluation :exType="ReportData.appraiserId" v-if="headersList.includes('综合数据评估')" />
                <!-- 群像社会属性 -->
                <groupImage v-if="headersList.includes('群像社会属性')"  />
                <!-- 多头借贷属性 -->
                <longBorrowing v-if="headersList.includes('多头借贷属性')"  />
                <!-- 地区分布 -->
                <areaDistribution v-if="headersList.includes('地区分布')" />
                <!-- 年龄评估 -->
                <ageAssess v-if="headersList.includes('年龄评估')" />
                <!-- 性别评估 -->
                <sexAssest v-if="headersList.includes('性别评估')" />
                <!-- 实际逾期天数占比评估 -->
                <overdueDays v-if="headersList.includes('实际逾期天数分布')" />
                <!-- 资产规模 -->
                <assetSize v-if="headersList.includes('资产规模分布')" />
                <!-- 放款金额分布 -->
                <loanAmount v-if="headersList.includes('放款金额分布')"  />
                <!-- 账龄分布 -->
                <accountAge v-if="headersList.includes('账龄分布')"  />
                <!-- 放贷时间分布 -->
                <lendingTime v-if="headersList.includes('放贷时间分布')"  />
                <!-- 贷款期数分布 -->
                <loanPeriod v-if="headersList.includes('贷款期数分布')"  />
                <!-- 抵押情况 -->
                <Mortgage v-if="ReportData.appraiserId == 2 && headersList.includes('抵押情况（银行类）')" ></Mortgage>
                <!-- 担保情况 -->
                <Guarantee  v-if="ReportData.appraiserId == 2 && headersList.includes('担保情况（银行类）')" ></Guarantee>
                <!-- 诉讼情况 -->
                <Litigation  v-if="ReportData.appraiserId == 2 && headersList.includes('诉讼情况（银行类）')" ></Litigation>
                <!-- 信用卡额度分析 -->
                <CreditCard  v-if="ReportData.appraiserId == 2 && headersList.includes('信用卡额度分析(银行类)')" ></CreditCard>
                <!-- 资产综述 -->
                <assetOverview  :viewReport="1" />
                <!-- 贷款期数分布 End -->

            </div>

        </div>
    </div>
</template>

<script setup name="CreateReport">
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
import assetOverview from "./../components/viewTplResults/AssetOver.vue"; 
import Litigation from "./../components/viewTplResults/Litigation.vue";
import Mortgage from "./../components/viewTplResults/Mortgage.vue"; 
import Guarantee from "./../components/viewTplResults/Guarantee.vue"; 
import CreditCard from "./../components/viewTplResults/CreditCard.vue";  

//查询信息
import { selectEvaluationRecord } from "@/api/assessment/assessment";

const router = useRouter();
const route = useRoute();
//表格信息
const ReportData = ref({});
//生成类型
const exType = ref(1);
const headersList  = ref([])
const fixedTop = ref(0);

//获取列表
function getList(){
    const { type, headers} = JSON.parse(
        sessionStorage.getItem(`view-Report`)
    );
    //类型
    exType.value = type;
    headersList.value = headers;
    let req = {
        id:route.params.id,
        appraiserId:exType.value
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

//返回
const onBack = () => {
  router.go(-1);
//   proxy.$tab.closeOpenPage(obj);
};

onMounted(()=>{
  window.addEventListener('scroll',handleScroll,true)
})

function handleScroll(){
  let scrollTop = window.pageYOffset;
  fixedTop.value = scrollTop;
}

</script>

<style lang="scss" scoped>
    .handle{
        padding:20px;
        position: fixed;
        background-color: #fff;
        width: 100%;
        z-index: 999;
    }
    .t-0{
        top: 0;
    }
    .view-right{
        height: 100%;
        overflow: auto;
    }
    #pdfCentent{
        width: 100%;
        padding: 1rem;
        margin-top: 60px;
        overflow: auto;
        .title{
            text-align: center;
            font-size: 28px; 
            font-weight: 700;
        }
        .wrap{
            margin:15px 0px;
            .name{
               margin-bottom: 15px;
               font-size: 18px; 
            }
        }
    }
</style>
