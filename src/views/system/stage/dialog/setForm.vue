<template>
  <el-dialog :title="title" v-model="open" width="700px" :before-close="cancel" append-to-body>
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="选择字段" prop="dictId">
        <el-select v-model="form.dictId" placeholder="请选择" @change="changeDictId()">
          <el-option v-for="item in optionalFieldList" :key="item.dictId" :label="item.dictName"
            :value="item.dictId"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="备注" prop="remark">
        <el-input v-model="form.remark" :rows="4" type="textarea" placeholder="请选择备注" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio :border="0" :label="0">启用</el-radio>
          <el-radio :name="1" :label="1">禁用</el-radio>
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
import { addField, editField, getFieldName } from "@/api/system/stage";
import { getToken } from "@/utils/auth";

//全局属性
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
const router = useRouter();
const route = useRoute();
const open = ref(false);
const loading = ref(false);
const title = ref(undefined);
const optionalFieldList = ref([]);
//状态
const classifyList = ref([]);
const typeInfo = ref([addField, editField]);
const exType = ref(0);
//表单属性
const data = reactive({
  form: {
    disposeStageId: route.params.id,
    dictId: undefined,
    fieldName: undefined,
    remark: undefined,
    disposeWay: undefined,
    sortNum: undefined,
    status: 0,
  },
  rules: {
    dictId: [{ required: true, message: "请选择字段", trigger: "blur" }],
    remark: [
      {
        required: true,
        pattern: /^\S*$/,
        message: "请不要输入空格",
        trigger: "blur",
      },
      { required: true, message: "请选择备注", trigger: "blur" }
    ],
    status: [{ required: true, message: "请选择状态", trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

//开启弹窗
function opendialog(row, disposeWay, sortNum) {
  getFieldNameList(disposeWay)
  title.value = row ? "编辑字段" : "新增字段";
  exType.value = row ? 1 : 0;
  form.value.disposeWay = disposeWay;
  form.value.sortNum = sortNum;
  open.value = true;
  if (row) {
    form.value = row;
  }
}

//获取字段名称
function getFieldNameList(disposeWay) {
  let req = {
    disposeWay: disposeWay
  }
  getFieldName(req).then((res) => {
    optionalFieldList.value = res.data;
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

//获取字典名称
function changeDictId() {
  optionalFieldList.value.forEach(item => {
    if (item.dictId == form.value.dictId) {
      form.value.fieldName = item.dictName
    }
  });
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    disposeStageId: route.params.id,
    dictId: undefined,
    fieldName: undefined,
    remark: undefined,
    status: 0,
  };
  proxy.$refs["uploadRef"]?.clearFiles();
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped></style>
