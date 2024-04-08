<template>
  <div class="column">
    <div class="column-box" :id="`column-box` + props.num"></div>
  </div>
</template>
<script setup>
import * as echarts from "echarts";
import { amountRangeSearch, accountingPeriodInterval } from "@/api/analyse/business";
//数据
const dataList = ref([]);
const loading = ref(false);
const props = defineProps({
  num: {
    type: Number,
    required: true,
  },
  type: {
    type: Number,
    default: 1,
  },
  query: {
    type: Object,
    required: true,
  },
});

const typeInfo = ref([amountRangeSearch, accountingPeriodInterval]);

//获取数据
function getList() {
  loading.value = true;
  let batchNumList = [];
  props.query.checkNodeList.forEach((item) => {
    item.list.forEach((v) => {
      batchNumList.push(v.id);
    });
  });
  let req = {
    startTime:
      props.query.clientOverdueStart?.length == 0
        ? undefined
        : props.query.clientOverdueStart?.[0],
    endTime:
      props.query.clientOverdueStart?.length == 0
        ? undefined
        : props.query.clientOverdueStart?.[1],
    batchNums: batchNumList,
  };
  if (props.query.period == "本月" && props.query.clientOverdueStart?.length == 0) {
    req.startTime = getMonthDate()[0];
    req.endTime = getMonthDate()[1];
  } else if (props.query.period == "本周" && props.query.clientOverdueStart?.length == 0) {
    req.startTime = getWeekDate()[0];
    req.endTime = getWeekDate()[1];
  } else if (props.query.period == "今年" && props.query.clientOverdueStart?.length == 0) {
    req.startTime = getYearsDate()[0];
    req.endTime = getYearsDate()[1];
  }
  typeInfo.value[props.type == 0 ? 0 : 1](req)
    .then((res) => {
      dataList.value = res.data;
      loading.value = true;
      getMap();
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

//格式化时间
function getMonthDate() {
  var date = new Date();
  date.setDate(1);
  var before = new Date(date.getFullYear(), date.getMonth() + 1, 0); //前一天
  var year = date.getFullYear();
  var month = date.getMonth() + 1;
  var day = date.getDate(1);

  var beforeMonth = before.getMonth() + 1;
  var beforeDay = before.getDate(0);

  month = month >= 10 ? month : "0" + month;
  day = day >= 10 ? day : "0" + day;
  beforeMonth = beforeMonth >= 10 ? beforeMonth : "0" + beforeMonth;
  beforeDay = beforeDay >= 10 ? beforeDay : "0" + beforeDay;

  return [
    `${year}-${month}-${day} 00:00:00`,
    `${year}-${beforeMonth}-${beforeDay} 00:00:00`,
  ];
}

//生成图表
function getMap() {
  console.log(dataList.value);
  //位置
  let MapID = echarts.init(document.getElementById(`column-box${props.num}`));
  //图表属性
  let options = {
    title: {
      text: props.type == 0 ? "金额区间分布" : "逾期账期",
    },
    tooltip: {
      trigger: "axis",
    },
    legend: {
      data: ["回款比率", "案件占比率"],
    },
    toolbox: {},
    calculable: true,
    xAxis: [
      {
        type: "category",
        // prettier-ignore
        data: dataList.value.map(item => item.section),
      },
    ],
    yAxis: [
      {
        type: "value",
      },
    ],
    series: [
      {
        name: "回款比率",
        type: "bar",
        data: dataList.value.map((item) => item.recoveryRatio),
        itemStyle: {
          //柱状图上方显示数值
          normal: {
            label: {
              show: true, //开启显示
              position: "top", //在上方显示
              textStyle: {
                //数值样式
                color: "black",
                fontSize: 16,
              },
              formatter: function (params) {
                //核心部分 formatter 可以为字符串也可以是回调
                if (params.value) {
                  //如果当前值存在则拼接
                  return params.value + "%";
                }
              },
            },
          },
        },
      },
      {
        name: "案件占比率",
        type: "bar",
        data: dataList.value.map((item) => item.proportionCases),
        itemStyle: {
          //柱状图上方显示数值
          normal: {
            label: {
              show: true, //开启显示
              position: "top", //在上方显示
              textStyle: {
                //数值样式
                color: "black",
                fontSize: 16,
              },
              formatter: function (params) {
                //核心部分 formatter 可以为字符串也可以是回调
                if (params.value) {
                  //如果当前值存在则拼接
                  return params.value + "%";
                }
              },
            },
          },
        },
      },
    ],
  };
  MapID.setOption(options);
  window.onresize = function () {
    MapID.resize();
  };
}

//获取当前周
function getWeekDate() {
  var date = new Date(
    new Date().getTime() - 3600 * 1000 * 24 * (new Date().getDay() - 1)
  );
  var before = new Date(
    new Date().getTime() + 3600 * 1000 * 24 * (7 - new Date().getDay())
  );
  var year = date.getFullYear();
  var month = date.getMonth() + 1;
  var day = date.getDate(1);

  var beforeMonth = before.getMonth() + 1;
  var beforeDay = before.getDate(0);

  month = month >= 10 ? month : "0" + month;
  day = day >= 10 ? day : "0" + day;
  beforeMonth = beforeMonth >= 10 ? beforeMonth : "0" + beforeMonth;
  beforeDay = beforeDay >= 10 ? beforeDay : "0" + beforeDay;

  return [
    `${year}-${month}-${day} 00:00:00`,
    `${year}-${beforeMonth}-${beforeDay} 00:00:00`,
  ];
}

//获取当前年
function getYearsDate() {
  var date = new Date();
  var year = date.getFullYear();

  return [`${year}-01-01 00:00:00`, `${year}-12-31 00:00:00`];
}

defineExpose({
  getList,
});

onMounted(() => {
  getMap();
});
</script>
<style lang="scss" scoped>
.column {
  width: 100%;
  height: 400px;
  margin-top: 40px;
  padding: 20px;
  border: 1px solid #dedede;
}
.column-box {
  width: 100%;
  height: 100%;
}
</style>
