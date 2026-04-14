<template>
  <el-dialog
    title="更换账户'"
    v-model="open"
    width="600px"
    :before-close="cancel"
    append-to-body
  >
    <el-form
      :model="form"
      class="mt10 "
      label-width="120px"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item class="mar0" label="开户行" prop="bankName">
        <el-input v-model="form.bankName" placeholder="请输入" />
      </el-form-item>
      <el-form-item class="mar0" label="账户名称" prop="accountName">
        <el-input v-model="form.accountName" placeholder="请输入" />
      </el-form-item>
      <el-form-item class="mar0" label="专属账户" prop="exclusiveAccount">
        <el-input v-model="form.exclusiveAccount" placeholder="请输入" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import {updateExclusiveAccountApi } from "@/api/finance/exclusiveRepayAccount";
//全局参数
const router = useRouter();
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
const loading = ref(false);
//开启
const open = ref(false);
//表单参数
const data = reactive({
  form: {
    bankName: undefined,
    accountName: undefined,
    exclusiveAccount: undefined,
  },
  rules: {
    bankName: [{ required: true, message: "请输入开户行！", trigger: "blur" }],
    accountName: [{ required: true, message: "请输入账户名称！", trigger: "blur" }],
    exclusiveAccount: [{ required: true, message: "请输入专属账户！", trigger: "blur" }],
  },
});
const { form ,rules } = toRefs(data);

//重置表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    bankName: undefined,
    accountName: undefined,
    exclusiveAccount: undefined,
  };
}

function opendialog(id){
    open.value = true;
    form.value.id= id;
}

//提交
function submit(){
    proxy.$refs["formRef"].validate((valid) => {
        if (valid) {
            loading.value = true;
            let req = JSON.parse(JSON.stringify(form.value));
            updateExclusiveAccountApi(req).then((res) =>{
                loading.value = false;
                proxy.$modal.msgSuccess("操作成功");
                cancel();
                emit("getList");
            }).catch(() => {
              loading.value = false;
            });
        } else {
            loading.value = false;
        }
    });
}

//取消
function cancel() {
  reset();
  open.value = false;
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped></style>
