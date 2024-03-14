<template>
  <el-dialog
    title="撤销诉讼"
    v-model="open"
    width="700px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="说明/撤销原因" prop="explain">
        <el-input
          v-model="form.explain"
          type="textarea"
          :rows="6"
          placeholder="请选择说明/撤销原因"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { insertSelective } from "@/api/lawsuit/launch";

//全局属性
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
const router = useRouter();
const caseId = ref(undefined);
const open = ref(false);
const loading = ref(false);
const dataObj = ref({});

//表单属性
const data = reactive({
  form: {
    explain: undefined,
  },
  rules: {
    explain: [{ required: true, message:  proxy.pleaseInput('说明/撤销原因'), trigger: "blur" }],
  },
});
const { form, rules } = toRefs(data);

//开启弹窗
function opendialog(id,data) {
  open.value = true;
  caseId.value = id;
  dataObj.value = data
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    explain: undefined,
  };
}

//提交
function submit() {
  console.log(dataObj.value.fullFilePath)
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      let req = {
        caseId: caseId.value,
        state: 4,
        explain: form.value.explain,
        transferor:dataObj.value.transferor,
        clientName:dataObj.value.clientName,
        batchNum:dataObj.value.batchNum,
        idCard:dataObj.value.idCard,
        fullFilePath:dataObj.value.fullFilePath ==null? [] :dataObj.value.fullFilePath
      };
      insertSelective([req])
        .then((res) => {
          loading.value = false;
          proxy.$modal.msgSuccess("操作成功");
          cancel();
          emit("getList");
        })
        .catch(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}


defineExpose({
  opendialog,
});

</script>
<style lang="scss" scoped></style>
