<template>
    <div class="view-right account-age">
        <div class="title">账龄占比评估</div>
         <div id="pdfCentent">
            <table class="view-table">
                <tr>
                    <td style="padding:10px 0px "  colspan="11">账龄占比评估</td>
                </tr>
                <tr>
                    <td style="padding:10px 0px ">账龄分布</td>
                    <td>户数</td>
                    <td>剩余本金</td>
                    <td>剩余利息</td>
                    <td>剩余本息</td>
                    <td>债权总额</td>
                    <td>户数%</td>
                    <td>剩余本金%</td>
                    <td>剩余利息%</td>
                    <td>剩余本息%</td>
                    <td>债权总额%</td>
                </tr>
                <tr v-for="(item,index) in Data" :key="index">
                    <td style="padding:10px 0px ">{{ item.region }}</td>
                    <td>{{ proxy.formatAmountWithComma(item.households||0) }}</td>
                    <td>{{ proxy.numFilter(item.principal||0) }}</td>
                    <td>{{ proxy.numFilter(item.interest||0) }}</td>
                    <td>{{ proxy.numFilter(item.principalAndInterest||0)}}</td>
                    <td>{{ proxy.numFilter(item.totalAmount||0) }}</td>
                    <td>{{ item.householdsPercentage }}</td>
                    <td>{{ item.principalPercentage }}</td>
                    <td>{{ item.interestPercentage }}</td>
                    <td>{{ item.principalAndInterestPercentage }}</td>
                    <td>{{ item.totalAmountPercentage }}</td>
                </tr>
            </table>
            <div class="map-title">账龄分布</div>
            <div class="map" id="AccountsMapItem" :key="new Date().getTime()"></div>
        </div>
    </div>
</template>
<script setup>
import * as echarts from "echarts";
import { agingDistribution } from "@/api/assessment/assessment";

//全局数据
const { proxy } = getCurrentInstance();
const Data = ref([]);
const route = useRoute();
const loading = ref(false);

//图表
function getMap() {
 
  //数据整理
  let ProvinceData = [];
  let UniverseData = [];
  let PrincipalData = [];
  for (let key in Data.value) {
    if (Data.value[key].region != "总计") {
      ProvinceData = ProvinceData.concat(Data.value[key].region);
      UniverseData = UniverseData.concat(Data.value[key].householdsPercentage?Number(Data.value[key].householdsPercentage.replace("%",'')):0);
      PrincipalData = PrincipalData.concat(Data.value[key].principalAndInterestPercentage?Number(Data.value[key].principalAndInterestPercentage.replace("%",'')):0);
      console.log()
    }
  }
  var options = {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "cross",
        crossStyle: {
          color: "#999",
        },
      },
    },
    legend: {
      data: ["户数%", "剩余本息%"],
    },
    xAxis: [
      {
        type: "category",
        data: ProvinceData,
        axisPointer: {
          type: "shadow",
        },
        axisLabel: {
          rotate: 30,
        },
      },
    ],
    yAxis: [
      {
        type: "value",
        name: "户数%",
        axisLabel: {
          formatter: "{value} %",
        },
      },
      {
        type: "value",
        name: "剩余本息%",
        axisLabel: {
          formatter: "{value} %",
        },
      },
    ],
    series: [
      {
        name: "户数",
        type: "bar",
        data: UniverseData,
        itemStyle: {
          normal: {
            color: "#5470c6",
          },
        },
      },
      {
        name: "剩余本息",
        type: "line",
        yAxisIndex: 1,
        data: PrincipalData,
        itemStyle: {
          normal: {
            color: "#ffb408",
          },
        },
        lineStyle: {
          normal: {
            width: 6,
          },
        },
      },
    ],
  };
  try {
    let MapID = echarts.init(document.getElementById("AccountsMapItem"));
    MapID.setOption(options);
  } catch (error) {
    
  }
 
}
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
      //生成图表
       setTimeout(()=>{
            getMap()
        },1000)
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
.view-right .title {
  margin: 1rem 0;
  font-size: 1.2rem;
  line-height: 2.5rem;
}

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
.map-title{
    margin-top: 50px;
    font-size: 24px;
    text-align: center;
}
#AccountsMapItem{
    margin: 2rem 0;
    height: 500px;
    width: 100%;
}
</style>
