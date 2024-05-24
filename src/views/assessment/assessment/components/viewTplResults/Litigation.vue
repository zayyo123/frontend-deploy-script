<template>
    <div class='view-right litigation'>
        <div>
            <div class="title">诉讼情况（银行类）</div>
            <table class="view-table">
                <tr>
                    <td style="padding:10px 0px " colspan="10">诉讼情况</td>
                </tr>
                <tr>
                    <td style="padding:10px 0px ">银行类型</td>
                    <td>总笔数</td>
                    <td>已诉</td>
                    <td>未诉</td>
                    <td>调解</td>
                    <td>支付令</td>
                    <td>其他(不明确)</td>
                    <td>已诉占比</td>
                    <td>已过诉讼时效</td>
                    <td>已过诉讼时效占比</td>
                </tr>
                <tr v-for="(item,index) in Data" :key="index">
                    <td style="padding:10px 0px ">{{item.project}}</td>
                    <td>{{proxy.formatAmountWithComma(item.number||0)}}</td>
                    <td>{{item.sued}}</td>
                    <td>{{item.noLawsuit}}</td>
                    <td>{{item.mediate}}</td>
                    <td>{{item.paymentOrder}}</td>
                    <td>{{item.other}}</td>
                    <td>{{item.suedProportion}}</td>
                    <td>{{item.expired}}</td>
                    <td>{{item.expiredProportion}}</td>
                </tr>
            </table>
        </div>
    </div>
</template>
<script setup>
import { agingDistribution } from "@/api/assessment/assessment";
//全局数据
const { proxy } = getCurrentInstance();
const Data = ref([]);
const route = useRoute();
const loading = ref(false);

//获取数据
//获取数据
function getData() {
  let req = {
    recordId: route.params.id,
  };
  loading.value = true;
  agingDistribution(req)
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
