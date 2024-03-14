<template>
    <el-dialog
    :title="exType == 0?'添加签名':'编辑签名'"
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
      <el-form-item class="mar0" label="签名名称" prop="autographName">
        <el-input style="width:360px" v-model="form.autographName" maxlength="20" show-word-limit  placeholder="请输入签名名称" />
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
import { addAutograph, updateAutograph } from "@/api/note/template";;
//全局配置
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
//接口参数
const typeInfo = ref([addAutograph, updateAutograph]);
//表单属性
const open = ref(false);
const loading = ref(false);
const exType = ref(0);
const reqId = ref(undefined)
//表单参数
const data = reactive({
  form: {
    autographName: undefined,
  },
  rules: {
    autographName: [{ required: true, message: proxy.pleaseInput('签名名称'), trigger: "blur" }],
  },
});
const { form ,rules} = toRefs(data);

//开启弹窗
function opendialog(type,row){
    open.value = true;
    exType.value= type;
    if(type == 1){
        reqId.value = row.id;
        form.value = row;
    }
}

//提交
function submit(){
    proxy.$refs["formRef"].validate((valid) => {
        if (valid) {
            loading.value = true;
            let req = {
                id:exType.value == 1?reqId.value:undefined,
                autographName:form.value.autographName
            }
            typeInfo.value[exType.value](req).then((res) =>{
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

//重置表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    autographName: undefined,
  };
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
<style lang="scss" scoped>

</style>
