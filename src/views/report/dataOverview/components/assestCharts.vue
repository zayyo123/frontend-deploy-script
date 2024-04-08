<template>
  <div
    id="assest-charts"
    :key="new Date().getTime()"
    class="assest-charts"
  ></div>
  <div
    id="add-assest-charts"
    :key="new Date().getTime()"
    class="assest-charts"
  ></div>
</template>

<script setup>
import * as echarts from "echarts";
import { numFilter } from "@/utils/common.js";
const store = useStore();
//生成图表
function getMap(mapData) {
  let yData = mapData.map((item) =>  item.data);
  let sumData = mapData.map((item,index) => item.dataAssemble)
  let MapID = echarts.init(document.getElementById(`assest-charts`));
  let allMapID = echarts.init(document.getElementById(`add-assest-charts`));
  allMapID.clear();
  MapID.clear();
  //图表属性
  let options = {
    tooltip: {
      trigger: "axis",
      formatter:function(params){
        let attr = ``;
        params.forEach((ele,index) => {
          if(index == 0){
            attr += `<div>${ele.axisValue}</div>`
          }
          let template = `<div>${ele.marker}
          <span>${ele.seriesName}</span>:
          <span>${Math.abs((ele.data*10000).toFixed(2))}元</span>
          </div>`
          attr += template;
        });
        let b = `<div>${attr}</div>`;
        return b;
      }
    },
    legend: {
      data: ["月度资产总规模"],
      right: 20,
    },
    grid: {
      left: "6%",
      right: "4%",
      bottom: "1%",
      containLabel: true,
    },

    xAxis: {
      type: "category",
      boundaryGap: false,
      data: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    },
    yAxis: {
      type: "value",
      name: "单位：万元",
      nameTextStyle: {
        align: "right",
      },
      splitNumber:10,
    },
    series: [
      {
        name: "月度资产总规模",
        type: "line",
        itemStyle: {
          color: "#F85A90",
        },
        data: yData,
      },
    ],
  };
  let optionAll = {
    tooltip: {
      trigger: "axis",
      formatter:function(params){
        let attr = ``;
        params.forEach((ele,index) => {
          if(index == 0){
            attr += `<div>${ele.axisValue}</div>`
          }
          let template = `<div>${ele.marker}
          <span>${ele.seriesName}</span>:
          <span>${Math.abs((ele.data*10000).toFixed(2))}元</span>
          </div>`
          attr += template;
        });
        let b = `<div>${attr}</div>`;
        return b;
      }
    },
    legend: {
      data: ["累计资产总规模"],
      right: 20,
    },
    grid: {
      left: "6%",
      right: "4%",
      bottom: "1%",
      containLabel: true,
    },

    xAxis: {
      type: "category",
      boundaryGap: false,
      data: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    },
    yAxis: {
      type: "value",
      name: "单位：万元",
      nameTextStyle: {
        align: "right",
      },
      splitNumber:10,
    },
    series: [
      {
        name: "累计资产总规模",
        type: "line",
        itemStyle: {
          color: store.state.settings.theme,
        },
        data: sumData,
      }
    ],
  }
  MapID.setOption(options);
  allMapID.setOption(optionAll);
  window.onresize = function () {
    MapID.resize();
    allMapID.resize();
  };
}
defineExpose({
  getMap,
});
</script>

<style scoped lang="scss">
.assest-charts {
  height: 350px;
  width: 46%;
  margin-right: 2%;
  top: 20px;
  display: inline-block;
}
</style>