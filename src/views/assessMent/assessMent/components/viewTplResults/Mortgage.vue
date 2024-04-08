<template>
    <div class="view-right mortgage">
        <div class="title">抵押情况（银行类）</div>
        <table class="view-table">
            <tr>
                <td style="padding:10px 0px " rowspan="2">银行类型</td>
                <td style="padding:10px 0px " colspan="3">抵押情况（笔数）</td>
                <td style="padding:10px 0px " colspan="3">抵押是否有效（笔数）</td>
                <td style="padding:10px 0px " colspan="5">抵押物对应欠款金额</td>
            </tr>
            <tr>
                <td style="padding:10px 0px ">有抵押物</td>
                <td>无抵押物</td>
                <td>抵押物不详</td>
                <td>有效</td>
                <td>无效</td>
                <td>不详</td>
                <td>有抵押物笔数占比</td>
                <td>有抵押物的笔数对应剩余本金金额</td>
                <td>有抵押物对应剩余本息金额</td>
                <td>有抵押物剩余本金金额占比</td>
                <td>有抵押物剩余本息金额占比</td>
            </tr>
            <tr v-for="(item,index) in Data" :key="index">
                <td style="padding:10px 0px ">{{item.project}}</td>
                <td>{{item.collateral}}</td>
                <td>{{item.noCollateral}}</td>
                <td>{{item.collateralUnknown}}</td>
                <td>{{item.validMortgage}}</td>
                <td>{{item.invalidMortgage}}</td>
                <td>{{item.mortgageUnknown}}</td>
                <td>{{item.collateralProportion}}</td>
                <td>{{proxy.numFilter(item.collateralMoney||0)}}</td>
                <td>{{proxy.numFilter(item.collateralPrincipal||0)}}</td>
                <td>{{item.collateralMoneyProportion}}</td>
                <td>{{item.collateralPrincipalProportion}}</td>
            </tr>
        </table>
    </div>
</template>
<script setup>
import { mortgageEvaluation } from "@/api/assessment/assessment";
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
  mortgageEvaluation(req)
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
