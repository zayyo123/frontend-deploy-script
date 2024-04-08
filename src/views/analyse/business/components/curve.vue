<template>
  <div class="curve" v-if="props.dataList?.length > 0">
    <div :loading="loading" class="curve-box" :id="`curve-box` + props.num"></div>
  </div>
</template>
<script setup>
import * as echarts from "echarts";
import { lineChartProcessing,lineChartProcessingTeam } from "@/api/analyse/business";

//数据
const curveList = ref({});
const loading = ref(false);
//请求接口
const typeInfo = ref([lineChartProcessing,lineChartProcessingTeam]);
const LINE_COLOR = [
  '#DD3532', '#F85A90', '#70dfdf', '#BF43D5', '#7C50C9', '#5C6BC0', '#2565E2', '#409EFF', '#0dDBEA', '#149E91',
'#1F9F25', '#79C027', '#B9D168', '#F1DC21', '#F2BD18', '#FD9000', '#D7562D', '#AD4927', '#FF5C1E','#ea7ccc'
];


const props = defineProps({
  num: {
    type: Number,
    required: true,
  },
  dataList: {
    type: Object,
    required: true,
  },
  type:{
    type: String,
    default:''
  },
  query:{
    type: Object,
    required: true,
  }
});


//获取数据
function getList(indexList){
  loading.value = true;
  let allTeamId = [];
  if(props.type?.length == 0){
    props.dataList.forEach((item,index) => {
      item.creates.forEach(v =>{
        allTeamId.push(v.id)
      })
    });
  }
  let req = {
    startTime:props.query.clientOverdueStart && props.query.clientOverdueStart?.length == 0?undefined:props.query.clientOverdueStart?.[0],
    endTime:props.query.clientOverdueStart && props.query.clientOverdueStart?.length == 0?undefined:props.query.clientOverdueStart?.[1],
    teamIds:props.type?.length == 0?allTeamId:(indexList?indexList.map(item => item.id):props.dataList.map(item => item.id))
  }
  if(props.query.period == '本月' && props.query.clientOverdueStart &&  props.query.clientOverdueStart?.length == 0){
    req.startTime = getMonthDate()[0];
    req.endTime = getMonthDate()[1]
  } else
  if(props.query.period == '本周' && props.query.clientOverdueStart && props.query.clientOverdueStart?.length == 0){
    req.startTime = getWeekDate()[0];
    req.endTime = getWeekDate()[1]
  } else
  if(props.query.period == '今年' && props.query.clientOverdueStart && props.query.clientOverdueStart?.length == 0){
    req.startTime = getYearsDate()[0];
    req.endTime = getYearsDate()[1]
  }
  typeInfo.value[props.type?.length == 0?0:1](req).then((res) => {
      loading.value = true;
      curveList.value = res.data;
      getMap();
  })
  .catch(() => {loading.value = false;});
}
getList()

//生成图表
function getMap() {
  let curveType = props.dataList.map(item => {
    if(props.type?.length == 0){
       return item.cname
    }else if(props.type?.length != 0){
      return item.cname
    }
  });
  let curveData = [];
  let arr = props.type?.length == 0? curveList.value.lineChartData :curveList.value[0].lineChartData
  arr.forEach((item,index) =>{
    let obj = {
      name: item.name,
      type: 'line',
      data:JSON.parse(JSON.stringify(item.bigDecimals)),
      itemStyle: {
        color: LINE_COLOR[(arr?.length-index) % 18]
      },
    }
    curveData.push(obj)
  })
  //位置
  let MapID = echarts.init(document.getElementById(`curve-box${props.num}`));
    MapID.clear();
  //图表属性
  let options = {
    title: {
      text: props.type?.length == 0?"总回款曲线":props.type,
    },
    tooltip: {
      trigger: "axis",
      formatter: function(params) {
          let axisdate = params[0]?.axisValueLabel;
          let astr = '';
          params.forEach(ele => {
            const data = ele.data;
            astr += `
              <div style="display: block;height:30px;width: 50%;float:left;">
                <i style="width: 10px;height: 10px;display: inline-block;background: ${ele.color};border-radius: 10px;"></i>
                <span>${ele.seriesName}: </span><span style="font-weight:700">${ele.data}</span>
              </div>
            `
          })
          const b = '<div style="width: 400px">'+'<div style="width: 400px;height:30px;">'+axisdate+'</div>' + astr + '<div>'
          return b
        },
        position: function(point, params, dom, rect, size) {
          let leftPoint = point[0] >250? -500:100
          return [point[0]+ leftPoint, 1]
        }
    },
    legend: {
      data:curveType,
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: props.type?.length == 0?curveList.value.list:curveList.value[0].list,
    },
    yAxis: {
      type: "value",
    },
    series: curveData,
  };
  MapID.setOption(options);
  window.onresize = function () {
    MapID.resize();
  };
}

//格式化时间
function getMonthDate(){
    var date = new Date();
    date.setDate(1)
    var before = new Date(date.getFullYear(), date.getMonth() + 1, 0); //前一天
    var year = date.getFullYear()
    var month = date.getMonth() + 1
    var day = date.getDate(1);

    var beforeMonth = before.getMonth() + 1;
    var beforeDay = before.getDate(0);

    month = month >= 10 ? month : '0' + month;
    day = day >= 10 ? day : '0' + day;
    beforeMonth = beforeMonth >= 10 ? beforeMonth : '0' + beforeMonth
    beforeDay = beforeDay >= 10 ? beforeDay : '0' + beforeDay

    return [`${year}-${month}-${day} 00:00:00`,`${year}-${beforeMonth}-${beforeDay} 00:00:00`]
}

//获取当前周
function getWeekDate(){
    var date = new Date(new Date().getTime()-(3600*1000*24* (new Date().getDay()-1)))
    var before = new Date(new Date().getTime()+(3600*1000*24* (7- new Date().getDay())))
    var year = date.getFullYear()
    var month = date.getMonth() + 1
    var day = date.getDate(1);

    var beforeMonth = before.getMonth() + 1;
    var beforeDay = before.getDate(0);

    month = month >= 10 ? month : '0' + month;
    day = day >= 10 ? day : '0' + day;
    beforeMonth = beforeMonth >= 10 ? beforeMonth : '0' + beforeMonth
    beforeDay = beforeDay >= 10 ? beforeDay : '0' + beforeDay

    return [`${year}-${month}-${day} 00:00:00`,`${year}-${beforeMonth}-${beforeDay} 00:00:00`]
}

//获取当前年
function getYearsDate(){
    var date = new Date();
    var year = date.getFullYear()

    return [`${year}-01-01 00:00:00`,`${year}-12-31 00:00:00`]
}

defineExpose({
  getList,
});
</script>
<style lang="scss" scoped>
.curve {
  width: 100%;
  height: 400px;
  margin-top: 40px;
  padding: 20px;
  border: 1px solid #dedede;
}
.curve-box {
  width: 100%;
  height: 100%;
}
</style>
