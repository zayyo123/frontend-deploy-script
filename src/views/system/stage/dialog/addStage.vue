<template>
  <el-dialog
    :title="title"
    v-model="open"
    width="700px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="阶段名称" prop="stageName">
        <el-input v-model="form.stageName" type="text" placeholder="请输入阶段名称" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio :label="0">启用</el-radio>
          <el-radio :label="1">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { addStage, editStage } from "@/api/system/stage";

//全局属性
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
const open = ref(false);
const loading = ref(false);
const title = ref(undefined);
const typeInfo = ref([addStage, editStage]);
const exType = ref(0);
//表单属性
const data = reactive({
  form: {
    status: 0,
    sortNum: undefined,
    stageName: undefined,
    disposeWay: undefined,
  },
  rules: {
    stageName: [
      {
        required: true,
        pattern: /^\S*$/,
        message: "请不要输入空格",
        trigger: "blur",
      },
      { required: true, message: "请输入阶段名称", trigger: "blur" },
    ],
    status: [{ required: true, message: "请选择状态", trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

//开启弹窗
function opendialog(row, type, sortNum) {
  title.value = row ? "编辑阶段" : "新增阶段";
  open.value = true;
  exType.value = row ? 1 : 0;
  form.value.sortNum = sortNum;
  if (row) {
    form.value = row;
  }
  form.value.disposeWay = type;
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//提交
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      typeInfo.value[exType.value](form.value)
        .then((res) => {
          loading.value = false;
          proxy.$modal.msgSuccess("操作成功");
          emit("getList", form.value.disposeWay);
          cancel();
        })
        .catch(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    stageName: undefined,
    status: 0,
    disposeWay: undefined,
  };
  proxy.$refs["uploadRef"]?.clearFiles();
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped></style>
