<template>
    <div class="view-right guarantee">
        <div class="title" >担保情况（银行类）</div>
        <table class="view-table">
            <tr>
                <td style="padding:10px 0px " rowspan="2">银行类型</td>
                <td style="padding:10px 0px " colspan="3">担保情况（笔数）</td>
                <td style="padding:10px 0px " colspan="5">担保情况（担保对应欠款金额）</td>
            </tr>
            <tr>
                <td style="padding:10px 0px ">有担保</td>
                <td>无担保</td>
                <td>担保不详</td>
                <td>有担保的笔数对应剩余本金金额</td>
                <td>有担保笔数对应剩余本息金额</td>
                <td>有担保笔数占比</td>
                <td>有担保剩余本金金额占比</td>
                <td>有担保剩余本息金额占比</td>
            </tr>
            <tr v-for="(item,index) in Data" :key="index">
                <td style="padding:10px 0px ">{{item.project}}</td>
                <td>{{item.guaranteed}}</td>
                <td>{{item.noGuarantee}}</td>
                <td>{{proxy.numFilter(item.guaranteeUnknown||0)}}</td>
                <td>{{proxy.numFilter(item.guaranteedRemainingPrincipal||0)}}</td>
                <td>{{item.remainingPrincipalInterest}}</td>
                <td>{{item.guaranteedProportion}}</td>
                <td>{{item.remainingPrincipalProportion}}</td>
                <td>{{item.remainingInterestProportion}}</td>
            </tr>
        </table>
    </div>
</template>
<script setup>
import { guaranteeAssessment } from "@/api/assessment/assessment";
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
  guaranteeAssessment(req)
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
