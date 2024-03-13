<template>
  <div class="view-right view-details" id="view-details">
    <div class="title">债权证据链完整性评估</div>
    <el-form
      class="view-from"
      :model="form"
      :rules="viewRules"
      label-position="top"
      ref="viewFormRef"
      :inline="true"
    >
      <div class="mb20">
        本项目债权类型为：<span class="fxn-text-red">{{ exType == 1?'消费金融':'银行个贷' }}</span>
      </div>
      <table class="view-table" :loading="loading">
        <tr>
          <td style="padding:10px 0px ">序号</td>
          <td>证据链明细</td>
          <td>评估情况</td>
          <td v-if="props.viewReport == 0">备注</td>
        </tr>
        <tr v-for="(item,index) in viewForm" :key="index">
          <td>{{index}}</td>
          <td>{{item.detailed}}</td>
          <td>
            <el-form-item  class="radio-check" @change="submitData" v-if="viewReport == 0">
              <el-radio-group v-model="viewForm[index].situation">
                <el-radio :label="false">
                    <el-icon :size="24" :color="!viewForm[index].situation ? '#FF5C68' : '#999999'"><Close /></el-icon>
                </el-radio>
                <el-radio :label="true">
                    <el-icon :size="24" :color="viewForm[index].situation ? '#3fc458' : '#999999'"><Check /></el-icon>
                </el-radio>
              </el-radio-group>
            </el-form-item>
            <div v-if="viewReport == 1">
              <el-icon v-if="!viewForm[index].situation" :size="24" :color="!viewForm[index].situation ? '#FF5C68' : '#999999'"><Close /></el-icon>
              <el-icon  v-if="viewForm[index].situation" :size="24" :color="viewForm[index].situation ? '#3fc458' : '#999999'"><Check /></el-icon>
            </div>
          </td>
          <td rowspan="18" v-if="props.viewReport == 0 && index == 0">符合就打钩，不符合打叉</td>
        </tr>
      </table>
      <div class="mt20">
        <el-form-item
          label="债权证据链综合评估"
          prop="evaluate"
          label-position="top"
          :label-width="formLabelWidth"
        >
          <textarea
            style="width: 50rem"
            type="textarea"
            class="asset-overview-input"
            v-model="form.evaluate"
            placeholder="请输入债权证据链综合评估"
            v-if="props.viewReport != 1"
          ></textarea>
          <div v-else-if="form.evaluate && props.viewReport == 1" class="asset-overview-box">
            <div v-for="(item,index) in form.evaluate.split('\n')" :key="index">{{ item }}</div>
          </div>
          <div class="asset-overview-box" v-else></div>
        </el-form-item>
        <div class="mt10">
           <el-button v-if="props.viewReport == 0" :loading="subloading" type="primary" @click="submitData">保存</el-button>
        </div>
      </div>
    </el-form>
  </div>
</template>
<script setup>
import { selectCreditEvidence ,updateCreditEvidence} from "@/api/assessment/assessment";

const props = defineProps({
  viewReport: {
    //是否事生成报告
    required: false,
    type:Number,
    default:0
  },
  exType:{
    required: true,
    type:Number,
    default:1
  }
});
//全局数据
const { proxy } = getCurrentInstance();
const route = useRoute();
//表单信息
const formWidth = ref("50px");
const formLabelWidth = ref("160px");
const loading = ref(false);
const viewForm = ref([]);
const viewRules = ref({
  evaluate: [{ required: false, message: proxy.pleaseInput('债权证据链综合评估'), trigger: "blur" }],
});
//表单属性
const form = ref({
  evaluate:undefined
})

//查询债权证据链评估
function getData(){
  let req = {
    recordId:route.params.id
  }
  selectCreditEvidence(req)
    .then((res) => {
      loading.value = false;
      viewForm.value = res.data.assessments;
      form.value.evaluate = res.data.totalEvaluation
    })
    .catch((err) => {
      loading.value = false;
    });
}
getData();

//提交数据
function submitData(){
  let req = {
    recordId:parseInt(route.params.id),
    assessments:viewForm.value,
    totalEvaluation:form.value.evaluate,
    templateType:props.exType
  }
   updateCreditEvidence(req)
    .then((res) => {
      proxy.$modal.msgSuccess("操作成功！");
    })
    .catch((err) => {});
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

.el-form-item {
  margin-bottom: 0;
}

.el-form-item.is-error {
  margin-bottom: 1.5rem;
}
:deep(.el-radio__input){
    display: none;
}
:deep(.el-icon){
    padding-top: 15px;
}
.radio-check{
    display: inline-block !important;
    margin-left: 20px;
}
.view-table{
    font-size: .7rem;
    width: 100%;
    border-top: 1px solid #333333;
    border-left: 1px solid #333333;
}
.asset-overview-input{
  background-color: #fff !important;
  width: 50rem;
  box-shadow:none;
  border:1px solid #ddd;
  border-radius: 2px;
  padding: 10px;
  height: 150px;
}
.asset-overview-input:focus{
  border:1px solid rgb(199, 199, 199);
}
.asset-overview-box{
  color: #555;
  font-size: 14px;
  padding: 10px;
  min-width: 50vw;
  min-height: 150px;
  border: 1px solid #999;
  & > div{
    line-height: 23px;
  }
}
</style>
