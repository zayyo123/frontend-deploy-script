<template>
  <el-dialog
    title="选择要设置的停催类型"
    v-model="open"
    width="600px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="40px">
      <el-form-item prop="questionType">
        <el-select v-model="form.questionType" style="width: 80%">
          <el-option v-for="item in questionOptions" :key="item.code" :label="item.info" :value="item.code"></el-option>
        </el-select>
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
import { addworkorder, getChannelSourceStates, getQuestionTypeStates, getComplaintLevelStates } from "@/api/assets/casemanage.js";
const { proxy } = getCurrentInstance(); 
const emit = defineEmits(["getList"]);
const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {
    questionType: undefined,
  },
  rules: {
    questionType: [{ required: true, message: "请选择停催类型！", trigger: "change" }],
  },
});

const { form, rules } = toRefs(data);

const questionOptions = ref([]); //问题类型下拉

//打开弹窗
function opendialog(caseId) {
  Promise.all([getChannelSourceStates(), getQuestionTypeStates(), getComplaintLevelStates()]).then(res => {
    questionOptions.value = res[1].data
    open.value = true;
    form.value.caseId = caseId;
  })
}

//提交
function submit() {
  // proxy.$refs["formRef"].validate((valid) => {
  //   if (valid) {
  //     loading.value = true;
  //     addworkorder(form.value)
  //       .then(() => {
  //         emit("getList");
  //         proxy.$modal.msgSuccess("工单已发起～");
  //         cancel();
  //       })
  //       .finally(() => {
  //         loading.value = false;
  //       });
  //   }
  // });
}

//取消
function cancel() {
  proxy.$refs["formRef"].resetFields();
  form.value = {
    questionType: undefined
  };
  open.value = false;
}

defineExpose({
  opendialog,
});
</script>

<style scoped></style>
