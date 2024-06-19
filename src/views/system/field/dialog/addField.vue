<template>
  <el-dialog
    :title="title"
    v-model="open"
    width="650px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="分类" prop="fieldClassify">
        <el-select
          v-model="form.fieldClassify"
          placeholder="请选择分类"
          clearable
          filterable
          :reserve-keyword="false"
        >
          <el-option
            v-for="item in fieldClassifyList"
            :key="item.info"
            :label="item.label"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="类型" prop="fieldType">
        <el-select
          v-model="form.fieldType"
          placeholder="请选择类型"
          clearable
          filterable
          :reserve-keyword="false"
          @change="changeType()"
        >
          <el-option
            v-for="item in typeList"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="字段名称" prop="dictName">
        <el-input
          v-model="form.dictName"
          type="textarea"
          :rows="4"
          placeholder="请输入字段名称"
        />
      </el-form-item>
      <el-form-item class="mar0" label="参数配置" prop="configStatus">
        <el-switch
          class="myswitch"
          v-model="form.configStatus"
          active-value="0"
          inactive-value="1"
          :disabled="['填写项','上传文件'].includes(form.fieldType)"
          active-text="开"
          inactive-text="关"
        ></el-switch>
      </el-form-item>
      <el-form-item class="mar0" label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="4"
          placeholder="请选择说明"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio label="0">启用</el-radio>
          <el-radio label="1">禁用</el-radio>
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
import { getDisposeWays, addField, editField } from "@/api/system/field";
import { getToken } from "@/utils/auth";

//全局属性
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
const router = useRouter();
const caseIds = ref([]);
const open = ref(false);
const loading = ref(false);
//状态
const fieldClassifyList = ref([]);
const typeInfo = ref([addField,editField]);
const exType = ref(0);
const title = ref(undefined);

const typeList = ref(["填写项","单选","多选","上传文件"]);
//表单属性
const data = reactive({
  form: {
    fieldClassify: undefined,
    fieldType: undefined,
    dictName:undefined,
    configStatus:0,
    remark:undefined,
    status:"0"
  },
  rules: {
    fieldClassify: [{ required: true, message: "请选择分类", trigger: "change" }],
    fieldType: [{ required: true, message: "请选择类型", trigger: "change" }],
    dictName: [
      {
        required: true,
        pattern: /^\S*$/,
        message: "请不要输入空格",
        trigger: "blur",
      },
      { required: true, message: "请选择字段名称", trigger: "blur" }
    ],
    configStatus: [{ required: true, message: "请选择参数配置", trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

//开启弹窗
function opendialog(row) {
  getTypeList()
  reset()
  open.value = true;
  exType.value = row? 1: 0;
  title.value = row ? "编辑字段" : "新增字段";
  if(row){
    form.value = row;
  }
}

//获取字段类型
function getTypeList(){
  getDisposeWays().then((res) =>{
    fieldClassifyList.value = res.data;
  })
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

//切换类型
function changeType(){
  form.value.configStatus = 1;
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    fieldClassify: undefined,
    type: undefined,
    dictName:undefined,
    configStatus:0,
    remark:undefined,
    status:"0"
  };
  proxy.$refs["uploadRef"]?.clearFiles();
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped>
</style>
