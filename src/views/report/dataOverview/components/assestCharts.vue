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
import { calculateEquidistantIndices, generateAxisLabels } from "@/utils/equidistantAxis.js";
const store = useStore();
//生成图表
function getMap(mapData) {
  let yData = mapData.map((item) => item.monthSum);
  let sumData = mapData.map((item) => item.totalSum)

  // 根据返回数据动态生成 X 轴刻度
  const len = mapData.length || 0;
  const centerIndex = len > 0 ? Math.floor((len - 1) / 2) : 0;
  const equidistantIndices = len > 0 ? [0, centerIndex, len - 1] : [];
  
  const xAxisLabels = generateAxisLabels(mapData);
  
  console.log('equidistantIndices:', equidistantIndices);
  console.log('xAxisLabels:', xAxisLabels);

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
      right: "12%",
      bottom: "8%",
      containLabel: true,
    },

    xAxis: {
      type: "category",
      boundaryGap: false,
      data: xAxisLabels,
      axisTick: {
        interval: (index) => equidistantIndices.includes(index)
      },
      axisLabel: {
        formatter: function(value, index) {
          // 只在等距点位置显示标签
          if (equidistantIndices.includes(index)) {
            return value;
          }
          return '';
        },
        interval: 0,
        rotate: 0
      }
    },
    yAxis: {
      type: "value",
      name: "单位：万元",
      nameTextStyle: {
        align: "right",
      },
      splitNumber:10,
      axisLabel: {
        formatter: function(value) {
          if (value >= 10000) {
            return (value / 10000).toFixed(1) + '万';
          }
          return value;
        },
        margin: 10,
      },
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
      right: "12%",
      bottom: "8%",
      containLabel: true,
    },

    xAxis: {
      type: "category",
      boundaryGap: false,
      data: xAxisLabels,
      axisTick: {
        interval: (index) => equidistantIndices.includes(index)
      },
      axisLabel: {
        formatter: function(value, index) {
          // 只在等距点位置显示标签
          if (equidistantIndices.includes(index)) {
            return value;
          }
          return '';
        },
        interval: 0,
        rotate: 0
      }
    },
    yAxis: {
      type: "value",
      name: "单位：万元",
      nameTextStyle: {
        align: "right",
      },
      splitNumber:10,
      axisLabel: {
        formatter: function(value) {
          if (value >= 10000) {
            return (value / 10000).toFixed(1) + '万';
          }
          return value;
        },
        margin: 10,
      },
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