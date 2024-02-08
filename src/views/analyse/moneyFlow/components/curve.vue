<template>
  <div class="curve" :style="{height : curveHeight + 'px'}" v-loading="loading">
    <div class="title">总回款曲线</div>
    <div class="curve-box" :id="`curve-box` + props.num"></div>
  </div>
</template>
<script setup>
import * as echarts from "echarts";
import { batchProcessing } from "@/api/analyse/business";

//数据
const curveList = ref({});
const loading = ref(false);
const LINE_COLOR = [
  '#DD3532', '#F85A90', '#70dfdf', '#BF43D5', '#7C50C9', '#5C6BC0', '#2565E2', '#409EFF', '#0dDBEA', '#149E91',
'#1F9F25', '#79C027', '#B9D168', '#F1DC21', '#F2BD18', '#FD9000', '#D7562D', '#AD4927', '#FF5C1E','#ea7ccc'
];
//定义总回款曲线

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
//定义高度
const curveHeight = ref(700);


//获取数据
function getList(){
  loading.value = true;
  let batchNumList = [];
  props.query.checkNodeList.forEach(item => {
    item.list.forEach(v =>{
      batchNumList.push(v.id)
    })
  });
  let req = {
     startTime:props.query.clientOverdueStart.length == 0?undefined:props.query.clientOverdueStart?.[0],
    endTime:props.query.clientOverdueStart.length == 0?undefined:props.query.clientOverdueStart?.[1],
    batchNums:batchNumList
  }
  if(props.query.period == '本月' && props.query.clientOverdueStart.length == 0){
    req.startTime = getMonthDate()[0];
    req.endTime = getMonthDate()[1]
  }else if(props.query.period == '本周' && props.query.clientOverdueStart.length == 0){
    req.startTime = getWeekDate()[0];
    req.endTime = getWeekDate()[1]
  }else if(props.query.period == '今年' && props.query.clientOverdueStart.length == 0){
    req.startTime = getYearsDate()[0];
    req.endTime = getYearsDate()[1]
  }
  batchProcessing(req).then((res) => {
      curveList.value = res.data;
      let colorLength = curveList.value.lineChartData.length;
      //动态改变整体高度
      curveHeight.value = 800 + colorLength/8*15;
        getMap();
  })
  .catch(() => {loading.value = false;});
}
getList()

//生成图表
function getMap() {
  const colorLength = curveList.value.lineChartData.length
  let curveData = [];
  let arr = curveList.value.lineChartData;
  arr.forEach((item,index) =>{
    let obj = {
      id: index,
      name: item.name,
      type: "line",
      data:item.bigDecimals,
      itemStyle: {
        color: LINE_COLOR[(arr.length-index) % 18]
      },
    }
    curveData.push(obj)
  })
  arr.forEach((item,index) =>{
    let obj = {
      name:  item.name + '回款率',
      type: "bar",
      stack: 'one',
      yAxisIndex: 1,
      data:item.collectionRateList,
      itemStyle: {
        color: LINE_COLOR[(arr.length-index) % 18]
      },
    }
    curveData.push(obj)
  })
  let curveDataLength = curveData.length;
  //计算网格的高度
  let gridLength = 120 + curveDataLength/8*15;
  //生成柱状图数据
  let curveType = curveList.value.lineChartData.map(item => item.name);
  let newCurveType = curveType.map(item => item +"回款率");
  newCurveType.forEach((v,i) =>{
    curveType.push(v)
  })
  //位置
  let MapID = echarts.init(document.getElementById(`curve-box${props.num}`));
   MapID.clear();
  //图表属性
  let options = {
    dataZoom:[{
      type: 'slider',
      realtime: true,
      start: 0,
      end:100,
      bottom:10
    },{
      type: "inside",  // 支持内部鼠标滚动平移
      start: 0,
      end: 100,
      zoomOnMouseWheel: false,  // 关闭滚轮缩放
      moveOnMouseWheel: true, // 开启滚轮平移
      moveOnMouseMove: true  // 鼠标移动能触发数据窗口平移 
    }],
    tooltip: {
      trigger: "axis",
       formatter: function(params) {
          //判断是否不显示tooltips
          let axisdate = params[0]?.axisValueLabel;
          let astr = '';
          let seriesNameList = [];
          params.forEach(ele => {
            const data = ele.data;
            if(window.selectSeries && window.selectSeries != ""){
              if(data == window.selectSeries){
                seriesNameList.push(ele.seriesName)
                astr += `
                  <div style="display: block;height:30px;width:${(ele.seriesName?.length >=18 && ele.data.length > 8)?'100%':'50%' };float:left;">
                    <i style="width: 10px;height: 10px;display: inline-block;background: ${ele.color};border-radius: 10px;"></i>
                    <span>${ele.seriesName}: </span><span style="font-weight:700">${ele.data}${ele.componentSubType == "bar"?'%':''}</span>
                  </div>
                `
              }
            }else{
              seriesNameList.push(ele.seriesName)
               astr += `
                  <div style="display: block;height:30px;width:${(ele.seriesName?.length >=18 && ele.data.length > 8)?'100%':'50%' };float:left;">
                    <i style="width: 10px;height: 10px;display: inline-block;background: ${ele.color};border-radius: 10px;"></i>
                    <span>${ele.seriesName}: </span><span style="font-weight:700">${ele.data}${ele.componentSubType == "bar"?'%':''}</span>
                  </div>
                `
            }
          })
          const b = `<div style="width:${seriesNameList.length < 2?'250px':'500px'}">`+'<div style="width: 500px;height:30px;">'+axisdate+'</div>' + astr + '<div>';
          return b
        },
        position: function(point, params, dom, rect, size) {
          let leftPoint = point[0] >300? -600:100
          return [point[0]+ leftPoint, 1]
        },
    },
    legend: {
      data:curveType,
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top:gridLength,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: curveList.value.list,
    },
    yAxis: [{
      type: "value",
      name: '债权总额',
    },{
      type: "value",
      name: '回款额',
      axisLabel: {
        formatter: '{value} %'
      }
    }],
    series: curveData,
  };
  MapID.setOption(options);
  window.onresize = function () {
    MapID.resize();
  };

  MapID.on('mousemove',function(params){                
    window.selectSeries= params.data;   
    window.selectColor = params.color  
  });    
 //当 鼠标移出线条时触发 ，如果不处理这个，鼠标移到空白上还有tooltip显示。
  MapID.on('mouseout', function (params) {
      window.selectSeries = '';
      window.selectColor = undefined;
  });   
  loading.value = false      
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
  margin-top: 40px;
  padding: 20px;
  border: 1px solid #dedede;
}
.curve-box {
  width: 100%;
  height: 100%;
}
.title{
  height: 40px;
  font-weight: 700;
  font-size: 20px;
}
</style>
