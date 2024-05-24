<template>
    <div class="view-right group-image">
        <div class="title">群像社会属性</div>
          <div id="pdfCentent">
            <el-row :gutter="20">
                <el-col :span="12">
                    <div class="map" id="MapItem" :key="new Date().getTime()+1"></div>
                </el-col>
                <el-col :span="12">
                    <div class="map" id="AgeItem" :key="new Date().getTime()+2"></div>
                </el-col>
                <el-col :span="12">
                    <table class="view-table">
                        <tr>
                            <td style="padding:10px 0px ">性别</td>
                            <td>户数</td>
                            <td>户数%</td>
                        </tr>
                        <tr v-for="(item,index) in sexData" :key="index">
                            <td style="padding:10px 0px ">{{item.name}}</td>
                            <td>{{proxy.formatAmountWithComma(item.value||0)}}</td>
                            <td>{{item.percent}}</td>
                        </tr>
                    </table>
                </el-col>
                <el-col :span="12">
                    <table class="view-table">
                        <tr>
                            <td style="padding:10px 0px "></td>
                            <td>30岁以下</td>
                            <td>31-45岁</td>
                            <td>45岁以上</td>
                        </tr>
                        <tr v-for="(item,index) in ageData" :key="index">
                            <td style="padding:10px 0px ">{{item.amountRange}}</td>
                            <td>{{item.one}}</td>
                            <td>{{item.two}}</td>
                            <td>{{item.three}}</td>
                        </tr>
                    </table>
                </el-col>
            </el-row>

            <el-row class="mt20">
                <el-col :span="12">
                    <div class="map" id="AreaItem" :key="new Date().getTime() +3"></div>
                </el-col>
                <el-col :span="12" style="line-height:40px">
                    <p>华北地区：（包括北京市、天津市、河北省、山西省、内蒙古自治区）</p>
                    <p>华东地区：（包括上海市、江苏省、浙江省、安徽省、江西省、山东省、福建省）</p>
                    <p>东北地区：（包括黑龙江省、吉林省、辽宁省）</p>
                    <p>华中地区：（包括河南省、湖北省、湖南省）</p>
                    <p>华南地区：（包括广东省、广西壮族自治区、海南省）</p>
                    <p>西南地区：（包括重庆市、四川省、贵州省、云南省、西藏自治区）</p>
                    <p>西北地区：（包括陕西省、甘肃省、青海省、宁夏回族自治区、新疆维吾尔自治区）</p>
                    <p>港澳台地区：（包括香港特别行政区、澳门特别行政区、台湾省）</p>
                </el-col>
            </el-row>

            <table class="view-table mt20">
                <tr>
                    <td style="padding:10px 0px "></td>
                    <td style="padding:10px 0px ">户数</td>
                    <td>剩余本息</td>
                    <td>户数%</td>
                    <td>剩余本息%</td>
                </tr>
                <tr v-for="(item,index) in areaData" :key="index">
                    <td style="padding:10px 0px ">{{item.region}}</td>
                    <td>{{proxy.formatAmountWithComma(item.households||0)}}</td>
                    <td>{{proxy.numFilter(item.remainingPrincipal||0)}}</td>
                    <td>{{item.householdsPercentage}}</td>
                    <td>{{item.remainingPrincipalPercentage}}</td>
                </tr>
            </table>

            <!-- 设置债权本金区间 -->
            <el-row class="mt20">
                <el-col :span="12">
                    <div class="map" style="margin-top: .25rem" id="SyItem"  :key="new Date().getTime() +4"></div>
                </el-col>
                <el-col :span="12">
                    <!-- <el-button v-if="$route.query.ftype" type="warning" plain @click="setAge">设置债权本金区间</el-button> -->
                    <table class="view-table mt20">
                        <tr>
                            <td style="padding:10px 0px ">剩余本金区间</td>
                            <td>笔数</td>
                        </tr>
                        <tr v-for="(item,index) in shengyuData" :key="index">
                            <td style="padding:10px 0px ">{{item.section || 0}}</td>
                            <td>{{proxy.formatAmountWithComma(item.quantity || 0)}}</td>
                        </tr>
                    </table>
                </el-col>
            </el-row>
            <!-- 设置债权本金区间 -->
        </div>
    </div>
</template>
<script setup>
import * as echarts from "echarts";
import { groupImageAttribute } from "@/api/assessment/assessment";
//全局数据
const { proxy } = getCurrentInstance();
const route = useRoute();
const loading = ref(false);
//数据
const sexData = ref([]);
const ageData = ref([]);
const areaData = ref([])
const shengyuData = ref([])
//获取数据
function getData(){
    let req = {
        recordId:route.params.id
    }
    loading.value = true;
    groupImageAttribute(req).then((res) => {
        loading.value = false;
        //整理性别参数
        res.data.basicReturnEntities.forEach((item,index) => {
            let obj = {};
            obj.name = item.gender;
            obj.value = item.households;
            obj.percent = item.percentageHouseholds;
            sexData.value.push(obj)
        });
        ageData.value = res.data.ageDistributions;
        areaData.value = res.data.localDistributions;
        shengyuData.value = res.data.remainingPrincipals;
        //生成性别图
         setTimeout(()=>{
            getSex()
            //生成年龄图
            getAge()
            //生成地区图
            getArea()
            //本金图
            getSy()
        },1000)
    }).catch((err) => {
        loading.value = false;
    });
}
getData()

//生成性别分布图
function getSex(){
    var options = {
        tooltip: {
            trigger: 'item'
        },
        legend: {
            top: '5%',
            left: 'center'
        },
        series: [
            {
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 20,
                    borderColor: '#fff',
                    borderWidth: 5
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: '40',
                        fontWeight: 'bold'
                    }
                },
                labelLine: {
                    show: false
                },
                data: sexData.value.filter(item => item.name != '总计')
            }
        ]
    };
    try {
        let chartDom = document.getElementById('MapItem');
        let MapID = echarts.init(chartDom);
        MapID.setOption(options);
        window.onresize = function () {
            MapID.resize();
        };
    } catch (error) {
        
    }
  
}
//年龄分布
function getAge(){
    let oneData = [];
    let twoData = [];
    let threeData = [];
    let xData = [];
    for(let key in ageData.value){
        if(ageData.value[key].amountRange != '总计'){
            xData = xData.concat(ageData.value[key].amountRange ? ageData.value[key].amountRange : 0)
            oneData = oneData.concat(ageData.value[key].one ? ageData.value[key].one : 0)
            twoData = twoData.concat(ageData.value[key].two ? ageData.value[key].two : 0)
            threeData = threeData.concat(ageData.value[key].three ? ageData.value[key].three : 0)
        }
    }
    let options = {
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
            data: ['30岁以下', '31-45岁', '45岁以上']
        },
        xAxis: [
            {
                type: 'category',
                data: xData,
                axisPointer: {
                    type: 'shadow'
                }
            }
        ],
        yAxis: [
            {
                show: false,
                type: 'value',
            }
        ],
        series: [
            {
                name: '30岁以下',
                type: 'bar',
                data: oneData
            },
            {
                name: '31-45岁',
                type: 'bar',
                data: twoData
            },
            {
                name: '45岁以上',
                type: 'bar',
                data: threeData
            }
        ]
    };
   try {
    let chartDom = document.getElementById('AgeItem');
    let MapID = echarts.init(chartDom);
    MapID.setOption(options);
    window.onresize = function () {
        MapID.resize();
    };
   } catch (error) {
    
   }
}

//地图设置
function getArea(){
    let areaList = [];
    let areaDAUS = [];
    let areaResidual = [];
    for(let key in areaData.value){
        if(areaData.value[key].region != '总计'){
            areaList = areaList.concat(areaData.value[key].region)
            areaDAUS = areaDAUS.concat(Number(areaData.value[key].householdsPercentage.replace("%",'')))
            areaResidual = areaResidual.concat(Number(areaData.value[key].remainingPrincipalPercentage.replace("%",'')))
        }
    }
    let areaArr = [];
    for(let keys in areaList){
        areaArr = areaArr.concat({name: areaList[keys],max: 100})
    }
    let options = {
        tooltip: {},
        legend: {
            data: ['户数%', '剩余本息%'],
            top:'top',
            left:10
        },
        radar: {
            // shape: 'circle',
            name: {
                textStyle: {
                    color: '#fff',
                    backgroundColor: '#999',
                    borderRadius: 8,
                    padding: [3, 5]
                }
            },
            indicator: areaArr
        },
        series: [{
            type: 'radar',
            symbolSize: 10,
            data: [
                {
                    value: areaDAUS,
                    name: '户数%'
                },
                {
                    value: areaResidual,
                    name: '剩余本息%'
                }
            ]
        }]
    };
    try {
        let chartDom = document.getElementById('AreaItem');
        let MapID = echarts.init(chartDom);
        MapID.setOption(options);
        window.onresize = function () {
            MapID.resize();
        };
    } catch (error) {
        
    }
}
//债权本金区间
function getSy(){
    let titleData = [];
    let valueData = [];
    for(let key in shengyuData.value){
        titleData = titleData.concat(shengyuData.value[key].section);
        valueData = valueData.concat(shengyuData.value[key].quantity);
    }
    let options = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'value',
            boundaryGap: [0, 0.01]
        },
        yAxis: {
            type: 'category',
            data: titleData
        },
        series: [
            {
                type: 'bar',
                data: valueData
            }
        ]
    };
    try {
        let chartDom = document.getElementById('SyItem');
        let MapID = echarts.init(chartDom);
        MapID.setOption(options);
        window.onresize = function () {
            MapID.resize();
        };
    } catch (error) {
        
    }
}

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
#MapItem, #AgeItem, #AreaItem, #SyItem{
    margin: 2rem 0;
    height: 400px;
    width: 100%;
}
#AreaItem{
    height: 350px !important;
    margin:0;
    padding-top: 20px;
}

#SyItem{
    height: 350px !important;
}
</style>
