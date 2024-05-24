<template>
      <div class="view-right credit-card">
            <div class="title">信用卡额度分析(银行类)</div>
            <table class="view-table">
                <tr>    
                    <td style="padding:10px 0px " colspan="10">农行信用卡额度分析</td>
                </tr>
                <tr>
                    <td style="padding:10px 0px ">信用卡额度</td>
                    <td>笔数</td>
                    <td>剩余未还本金</td>
                    <td>剩余利息</td>
                    <td>最后应还总额</td>
                    <td>债权金额(元)</td>
                    <td>剩余本息</td>
                    <td>笔数%</td>
                    <td>剩余利息占本息比</td>
                    <td>剩余本金占本息比</td>
                </tr>
                <tr v-for="(item,index) in Data" :key="index">
                    <td style="padding:10px 0px ">{{proxy.numFilter(item.creditCardSection||0)}}</td>
                    <td>{{proxy.formatAmountWithComma(item.number||0)}}</td>
                    <td>{{proxy.numFilter(item.creditCardMoney||0)}}</td>
                    <td>{{proxy.numFilter(item.residualInterest||0)}}</td>
                    <td>{{proxy.numFilter(item.finalTotalAmount||0)}}</td>
                    <td>{{proxy.numFilter(item.loanAmount||0)}}</td>
                    <td>{{proxy.numFilter(item.residualPrincipalAndInterest||0)}}</td>
                    <td>{{item.numberPercentage}}</td>
                    <td>{{item.residualInterestPercentage}}</td>
                    <td>{{item.creditCardMoneyPercentage}}</td>
                </tr>
            </table>
        </div>
</template>
<script setup>
import { creditCardEvaluation } from "@/api/assessment/assessment";
//全局数据
const { proxy } = getCurrentInstance();
const Data = ref([]);
const route = useRoute();
const loading = ref(false);

//获取数据
function getData() {
  let req = {
    recordId: route.params.id,
  };
  loading.value = true;
  creditCardEvaluation(req)
    .then((res) => {
      loading.value = false;
      Data.value = res.data;
    })
    .catch((err) => {
      loading.value = false;
    });
}
getData();
</script>
<style lang="scss" scoped>
.view-right{
    background-color: #fff;
    padding: 20px 40px;
    border:1px solid #999;
    border-radius: 10px;
    margin-bottom:30px;
}
.view-right .title{
    margin: 1rem 0;
    font-size: 1.2rem;
    line-height: 2.5rem;
}

.view-table{
    font-size: .7rem;
    width: 100%;
    table-layout: fixed;
    border-top: 1px solid #333333;
    border-left: 1px solid #333333;
}

.view-table td{
    padding: .2rem 0;
    text-align: center;
    box-sizing: border-box;
    word-wrap:break-word;
    word-break:break-all;
    vertical-align: middle;
    position: relative;
    border-right: 1px solid #333333;
    border-bottom: 1px solid #333333;
    -webkit-transition: background-color .25s ease;
    transition: background-color .25s ease;
}
</style>
