<template>
  <el-dialog title="发起工单" v-model="open" width="600px" :before-close="cancel" append-to-body>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="78px">
      <el-form-item label="渠道来源" prop="channelSource">
        <el-select v-model="form.channelSource" style="width: 240px">
          <el-option v-for="item in channelOptions" :key="item.code" :label="item.info" :value="item.code"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="问题类型" prop="questionType">
        <el-select v-model="form.questionType" style="width: 240px">
          <el-option v-for="item in questionOptions" :key="item.code" :label="item.info" :value="item.code"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="form.questionType == '投诉'" label="投诉至" prop="complaintLevel">
        <el-select v-model="form.complaintLevel" style="width: 240px">
          <el-option v-for="item in complaintOptions" :key="item.code" :label="item.info"
                     :value="item.code"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="来电号码" prop="callNumber">
        <el-input v-model="form.callNumber" placeholder="请输入" style="width: 240px" maxlength="11"></el-input>
      </el-form-item>
      <el-form-item label="问题内容" prop="questionContent">
        <el-input type="textarea" v-model="form.questionContent" show-word-limit maxlength="300"
                  placeholder="请输入"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import {
  addworkorder,
  getChannelSourceStates,
  getQuestionTypeStates,
  getComplaintLevelStates
} from "@/api/assets/casemanage.js";

const {proxy} = getCurrentInstance();
const emit = defineEmits(["getList"]);
const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {},
  rules: {
    channelSource: [{required: true, message: "请选择渠道来源！", trigger: "change"}],
    questionType: [{required: true, message: "请选择问题类型！", trigger: "change"}],
    complaintLevel: [{required: true, message: "请选择投诉等级！", trigger: "change"}],
    questionContent: [{required: true, message: "请填写问题内容！", trigger: "blur"}],
  },
});

const {form, rules} = toRefs(data);

const channelOptions = ref([]); //渠道来源下拉
const questionOptions = ref([]); //问题类型下拉
const complaintOptions = ref([]); //投诉等级下拉

//打开弹窗
function opendialog(data) {
  Promise.all([getChannelSourceStates(), getQuestionTypeStates(), getComplaintLevelStates()]).then(res => {
    channelOptions.value = res[0].data
    questionOptions.value = res[1].data
    complaintOptions.value = res[2].data
    open.value = true;
    form.value = data;
  })
}

//提交
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      console.log(form.value)
      let data = {}
      if(form.value.allQuery){
        data = {
          queryParams: {
            ...form.value.queryParams
          },
          workOrder: {
            callNumber: form.value.callNumber,
            channelSource: form.value.channelSource,
            questionContent: form.value.questionContent,
            questionType: form.value.questionType,
          }
        }
        delete data.queryParams.pageNum
        delete data.queryParams.pageSize
      }else {
        data= {
          queryParams: {
            allQuery: form.value.allQuery,
            caseId: form.value.caseId || ''
          },
          workOrder: {
            callNumber: form.value.callNumber,
            channelSource: form.value.channelSource,
            questionContent: form.value.questionContent,
            questionType: form.value.questionType,
            workIds: form.value.workIds,
          }
        }
      }


      addworkorder(data).then(() => {
        emit("getList");
        proxy.$modal.msgSuccess("工单已发起～");
        cancel();
      }).finally(() => loading.value = false);
    }
  });
}

//取消
function cancel() {
  proxy.$refs["formRef"].resetFields();
  form.value = {};
  open.value = false;
}

defineExpose({opendialog,});
</script>

<style scoped></style>
