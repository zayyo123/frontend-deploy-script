<template>
<div class="view-right long-borrowing">
    <div class="title">多头借贷属性</div>
     <div id="pdfCentent">
        <table class="view-table">
            <tr>
                <td ></td>
                <td style="padding:10px 0px ">1笔</td>
                <td>2-5笔</td>
                <td>5-10笔</td>
                <td>10笔以上</td>
            </tr>
            <tr v-for="(item,index) in Data" :key="index">
                <td style="padding:10px 0px ">{{item.amountRange}}</td>
                <td>{{item.oneNumber || 0}}</td>
                <td>{{item.twoNumber || 0}}</td>
                <td>{{item.threeNumber || 0}}</td>
                <td>{{item.fourNumber || 0}}</td>
            </tr>
        </table>
        <div class="map-title">多头借贷分布</div>
        <div class="map" id="LongsMapItem" :key="new Date().getTime()"></div>
    </div>
</div>
</template>
<script setup>
import * as echarts from "echarts";
import { generateData } from "@/api/assessment/assessment";
//全局数据
const { proxy } = getCurrentInstance();
const route = useRoute();
const loading = ref(false);
const Data = ref([])

//生成图表
function getMap(){
   
    //数据准备
    let oneData = [];
    let twoData = [];
    let threeData = [];
    let fourData = [];
    for(let key in Data.value){
        oneData = oneData.concat(Data.value[key].oneNumber);
        twoData = twoData.concat(Data.value[key].twoNumber);
        threeData = threeData.concat(Data.value[key].threeNumber);
        fourData = fourData.concat(Data.value[key].fourNumber);
    }

    var options = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross',
                crossStyle: {
                    color: '#999'
                }
            }
        },
        legend: {
            data: ['笔数',]
        },
        xAxis: [
            {
                type: 'category',
                data: ['1K≤多头借贷金额<5K','5K≤多头借贷金额<10K','15K≤多头借贷金额<20K'],
                axisPointer: {
                    type: 'shadow'
                },
                // axisLabel: {
                //     rotate: 10
                // }
            }
        ],
        yAxis: [
            {
                show: false,
                type: 'value',
                name: '隐藏区间',
                axisLabel: {
                    formatter: '{value} %'
                }
            },
            {
                show: false,
                type: 'value',
                name: '隐藏区间',
                axisLabel: {
                    formatter: '{value} %'
                }
            },
        ],
        series: [
            {
                name: '1笔',
                type: 'bar',
                data: oneData,
                itemStyle: {
                    normal: {
                        color: '#5470c6'
                    }
                }
            },
            {
                name: '2-5笔',
                type: 'bar',
                data: twoData,
                itemStyle: {
                    normal: {
                        color: '#5470c6'
                    }
                }
            },
            {
                name: '5-10笔',
                type: 'line',
                yAxisIndex: 1,
                data: threeData,
                itemStyle: {
                    normal: {
                        color: '#ffb408'
                    }
                },
                lineStyle: {
                    normal: {
                        width: 6
                    }
                }
            },
            {
                name: '10笔以上',
                type: 'line',
                yAxisIndex: 1,
                data: fourData,
                itemStyle: {
                    normal: {
                        color: '#ffb408'
                    }
                },
                lineStyle: {
                    normal: {
                        width: 6
                    }
                }
            }
        ]
    };
   try {
    let chartDom = document.getElementById('LongsMapItem');
    let MapID = echarts.init(chartDom);
    MapID.setOption(options);
    window.onresize = function () {
        MapID.resize();
    };
   } catch (error) {
    
   }
}
//获取数据
function getData(){
    let req = {
        recordId:route.params.id
    }
    loading.value = true;
    generateData(req).then((res) => {
        loading.value = false;
        Data.value = res.data;
        //生成图表
         setTimeout(()=>{
          getMap()
      },1000)
    }).catch((err) => {
        loading.value = false;
    });
}
getData()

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
#LongsMapItem{
    margin: 2rem 0;
    height: 500px;
    width: 100%;
}

</style>
