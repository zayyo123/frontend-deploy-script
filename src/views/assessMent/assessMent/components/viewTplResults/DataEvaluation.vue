<template>
     <div class="view-right data-evaluation">
          <div class="title" >债权评估综述 </div>
            <div id="pdfCentent">
            <table class="view-table" v-if="props.exType == 1">
                <tr>
                    <td  style="padding:10px 0px " colspan="16">债权评估综述</td>
                </tr>
                <tr>
                    <td style="padding:10px 0px ">项目</td>
                    <td>总债权规模</td>
                    <td>总笔数</td>
                    <td>贷款金额</td>
                    <td>放款件均</td>
                    <td>剩余本金</td>
                    <td>剩余利息</td>
                    <td>剩余本息金额</td>
                    <td>剩余本金占比</td>
                    <td>剩余利息占比</td>
                    <td>历史总还款金额</td>
                    <td>剩余本金件均</td>
                    <td>剩余本息件均</td>
                </tr>
                <tr v-for="(item,index) in Data" :key="index" :loading="loading">
                    <td style="padding:10px 0px ">{{item.project}}</td>
                    <td>{{item.totalDebtScale}}</td>
                    <td>{{proxy.formatAmountWithComma(item.totalNumber||0)}}</td>
                    <td>{{proxy.numFilter(item.loanAmount||0)}}</td>
                    <td>{{item.loanItems}}</td>
                    <td>{{proxy.numFilter(item.remainingPrincipal||0)}}</td>
                    <td>{{proxy.numFilter(item.residualInterest||0)}}</td>
                    <td>{{proxy.numFilter(item.remainingPrincipalAndInterest||0)}}</td>
                    <td>{{item.proportionPrincipal}}</td>
                    <td>{{item.interestPercentage}}</td>
                    <td>{{proxy.numFilter(item.historicalTotalRepayment||0)}}</td>
                    <td>{{item.surplusPrincipal}}</td>
                    <td>{{item.surplusInterest}}</td>
                </tr>
            </table>
             <table class="view-table" v-if="props.exType == 2">
                <tr>
                    <td style="padding:10px 0px " colspan="16">债权评估综述</td>
                </tr>
                <tr>
                    <td style="padding:10px 0px ">项目</td>
                    <td>总笔数</td>
                    <td>债权金额</td>
                    <td>债权本金</td>
                    <td>剩余利息</td>
                    <td>剩余本息</td>
                    <td>债权总额</td>
                    <td>债权本金件均</td>
                    <td>债权金额件均</td>
                    <td>本息件均</td>
                    <td>笔数占比</td>
                    <td>剩余利息占债权本金比</td>
                    <td>剩余利息占本息比</td>
                    <td>债权本金占本息比</td>
                </tr>
                <tr v-for="(item,index) in Data" :key="index" :loading="loading">
                    <td style="padding:10px 0px ">{{item.project}}</td>
                    <td>{{proxy.formatAmountWithComma(item.totalNumber||0)}}</td>
                    <td>{{proxy.numFilter(item.loanAmount||0)}}</td>
                    <td>{{proxy.numFilter(item.remainingPrincipal||0)}}</td>
                    <td>{{proxy.numFilter(item.residualInterest||0)}}</td>
                    <td>{{proxy.numFilter(item.remainingPrincipalAndInterest||0)}}</td>
                    <td>{{proxy.numFilter(item.totalDebtScale||0)}}</td>
                    <td>{{item.surplusPrincipal}}</td>
                    <td>{{item.loanItems}}</td>
                    <td>{{item.surplusInterest}}</td>
                    <td>{{item.proportionTransactions}}</td>
                    <td>{{item.interestPrincipal}}</td>
                    <td>{{item.interestPrincipalInterest}}</td>
                    <td>{{item.principalPrincipalInterest}}</td>
                </tr>
            </table>
         </div>
     </div>
</template>
<script setup>
import { comprehensiveDataEvaluation } from "@/api/assessment/assessment";
//全局数据
const { proxy } = getCurrentInstance();
const route = useRoute();
//父组件数据
const props = defineProps({
  exType:{
    required: true,
    type:Number,
  }
});
//表格数据
const Data = ref([]);
const loading = ref(false);
//获取数据
function getData(){
    let req = {
        recordId:route.params.id
    }
    loading.value = true;
    comprehensiveDataEvaluation(req).then((res) => {
        loading.value = false;
        Data.value = res.data;
    }).catch((err) => {
        loading.value = false;
    });
}
getData()

</script>
<style lang="scss" scoped>
.view-table {
  font-size: 0.7rem;
  width: 100%;
  border-top: 1px solid #333333;
  border-left: 1px solid #333333;
}

.view-table td {
  padding: 0.2rem 0;
  text-align: center;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
  border-right: 1px solid #333333;
  border-bottom: 1px solid #333333;
  -webkit-transition: background-color 0.25s ease;
  transition: background-color 0.25s ease;
}
.view-right{
    background-color: #fff;
    padding: 20px 40px;
    border:1px solid #999;
    border-radius: 10px;
    margin-bottom:30px;
}
.view-right .title {
  margin: 1rem 0;
  font-size: 1.2rem;
  line-height: 2.5rem;
}
</style>