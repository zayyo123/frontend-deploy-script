<template>
  <div class="app-container">
    <el-row :gutter="20" style="height: 100%;min-width:1200px">
      <el-col :span="4" :xs="24">
        <div class="head-container">
          <div
            class="layout-item"
            :class="{ active: index == isActive }"
            v-for="(item, index) in layList"
            :key="index"
            @click="toHandleUrage(item.id, index)"
          >
            {{ item.title }}
          </div>
          <div
            class="layout-item"
             v-if="extype == 2"
            :class="{ active: 8 == isActive }"
            @click="toHandleUrage(`.card-box`, 8)"
          >
           信用卡额度区间设置
          </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24" style="height: 100%">
        <div class="submit-box">
          <div>参数设置</div>
          <div class="mt20">
            {{
              `注：如需要设置下限，请填写“0”符号，如设置小于24的数据，则填写 （0 ≤ 资产规模 < 24）；设置上限，请填写“+”符号，
                    如设置大于等于24的数据，则填写（24 ≤ 资产规模 < +）即可`
            }}
          </div>
          <div class="foot-button">
            <el-button @click="cancel">取 消</el-button>
            <el-button type="primary" :loading="subloading" @click="submit"
              >应用</el-button
            >
          </div>
        </div>
        <div class="parameter-box" :loading="loading">
          <!-- 年龄区间设置 -->
          <ageBox v-model:ageLists="paramrterList.ageList" />
          <!-- 实际逾期天数区间设置 -->
          <overDaysBox v-model:overdueDaysList="paramrterList.overdueDaysList" />
          <!-- 资产规模 -->
          <assetsBox v-model:assetScaleList="paramrterList.assetScaleList" />
          <!-- 放贷金额区间设置 -->
          <loansBox v-model:loanAmountList="paramrterList.loanAmountList" />
          <!-- 账龄区间设置 -->
          <agingBox v-model:assetAgingList="paramrterList.assetAgingList" />
          <!-- 放贷时间区间设置 -->
          <lendingBox v-model:lendingTimeList="paramrterList.lendingTimeList" />
          <!-- 本金区间设置 -->
          <periodsBox v-model:periodsNumberList="paramrterList.periodsNumberList" />
          <!-- 贷款期数设置 -->
          <principalBox v-model:principalLists="paramrterList.principalList" />
          <!-- 信用卡额度区间 -->
          <creditCardBox v-model:creditCardList="paramrterList.creditCardList" v-if="extype == 2" />
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script setup name="SetParameter">
import { selectParameterSetting,updateParameterSetting ,selectEvaluationRecord } from "@/api/assessment/assessment";
import ageBox from "./../components/params/ageBox.vue";
import agingBox from "./../components/params/agingBox.vue";
import assetsBox from "./../components/params/assetsBox.vue";
import creditCardBox from "./../components/params/creditCardBox.vue";
import lendingBox from "./../components/params/lendingBox.vue";
import loansBox from "./../components/params/loansBox.vue";
import overDaysBox from "./../components/params/overDaysBox.vue";
import periodsBox from "./../components/params/periodsBox.vue";
import principalBox from "./../components/params/principalBox.vue";

//全局数据
const { proxy } = getCurrentInstance();
const route = useRoute();
//导航设置
const layList = ref([
  { id: ".age-box", title: "年龄区间设置" },
  { id: ".over-day-box", title: "实际逾期天数区间设置" },
  { id: ".assest-box", title: "资产规模区间设置" },
  { id: ".loans-box", title: "放款金额区间设置" },
  { id: ".aging-box", title: "账龄区间设置" },
  { id: ".lending-box", title: "放贷时间区间设置" },
  { id: ".principal-box", title: "贷款期数设置" },
  { id: ".periods-box", title: "本金区间设置" },
]);
//选中
const isActive = ref(0);
const loading = ref(false);
const subloading = ref(false);
const extype = ref(undefined);
//参数设置
const paramrterList = ref({
  id:undefined,
  recordId:undefined,
  ageList:[],
  overdueDaysList:[],
  assetScaleList:[],
  loanAmountList:[],
  assetAgingList:[],
  lendingTimeList:[],
  periodsNumberList:[],
  principalList:[],
  creditCardList:[]
})
//获取列表
function getList(){
  let req = {
    id:route.params.id
  }
  selectEvaluationRecord(req)
    .then((res) => {
      extype.value = res.rows[0].appraiserId;
      getParams();
    })
    .catch(() => {});
}
getList()

//跳转锚点
function toHandleUrage(id, index) {
  isActive.value = index;
  document
    .querySelector(id)
    .scrollIntoView({ behavior: "auto", block: "start", inline: "nearest" });
    document.body.scrollTop = document.documentElement.scrollTop = 0;
}

async function getParams(){
  let req = {
    recordId:route.params.id
  }
  loading.value = true;
  await selectParameterSetting(req).then((res) => {
    let params = res.data; 
    //去除加号
    Object.keys(params).forEach((key) => {
      if(key != 'id' && key != 'recordId'){
        params[key].forEach((item,index) =>{
          if(item.endNumeric && item.endNumeric == -1){
            item.endNumeric = "+";
          } 
          if(item.endAmount && item.endAmount == -1 ){
            item.endAmount = "+";
          }
          if(key == 'periodsNumberList' && item.startNumeric && item.startNumeric == -1){
             item.endAmount = "+";
          }
        })
      }
    });
    paramrterList.value = params;
    loading.value = false
  })
  .catch(() => {
    loading.value = false
  });
}

//提交参数设置
function submit(){
  let req = JSON.parse(JSON.stringify(paramrterList.value));
  //添加排序
  Object.keys(req).forEach((key) => {
    if(key != 'id' && key != 'recordId'){
      req[key].forEach((item,index) =>{
        if(item.endNumeric && item.endNumeric.toString().indexOf("+") > -1 && item.endNumeric?.length > 1){
          return proxy.$modal.msgWarning(`后区间参数【${item.endNumeric}】设置错误`)
        }
        if(item.endAmount && item.endAmount?.toString().indexOf("+") > -1 && item.endAmount.length > 1){
          return proxy.$modal.msgWarning(`后区间参数【${item.endAmount}】设置错误`)
        }
      })
      req[key].forEach((item,index) =>{
        item.sort = index + 1;
        if(item.endNumeric && item.endNumeric == "+"){
          item.endNumeric = -1;
        }
        if(item.endAmount && item.endAmount == "+"){
          item.endAmount = -1;
        }
      })
    }
  });
  subloading.value = true;
  updateParameterSetting(req).then((res) => {
    subloading.value = false;
    proxy.$modal.msgSuccess("操作成功！");
    cancel();
  })
  .catch(() => {
    loading.value = false
    subloading.value = false;
  });
}
//取消
function cancel(){
  const obj = { path: "/assessment/assessment" };
  proxy.$tab.closeOpenPage(obj);
}
watch(() =>paramrterList.value.assetScaleList,(val) =>{
  console.log(paramrterList.value.assetScaleList)
})


</script>
<style lang="scss" scoped>
.layout-item {
  width: 100%;
  height: 50px;
  text-align: center;
  line-height: 50px;
  background-color: #fff;
  border: 2px solid #fff;
  color: #333;
  cursor: pointer;
}
.layout-item:hover {
  background-color: #e5f0ff;
}
.active {
  background-color: #e5f0ff;
}
.submit-box {
  padding: 10px 20px;
  border: 1px solid #ddd;
  box-shadow: 0px 0px 1px rgb(0 0 0 / 35%);
  .foot-button {
    text-align: right;
    margin-top: 20px;
  }
}
.parameter-box {
  height: 100%;
  flex: 1;
  padding: 20px 50px;
  background-color: rgb(240, 240, 240);
  max-height: 660px;
  overflow: auto;
}
:deep(.el-form){
  width: 700px;
}
</style>
