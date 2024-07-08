<template>
  <el-dialog
    :title="title"
    v-model="open"
    width="700px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="选择字段" prop="fieldName">
        <el-select v-model="form.fieldName" placeholder="请选择" clearable>
          <el-option
            v-for="item in optionalFieldList"
            :key="item.code"
            :label="item.info"
            :value="item.info"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="排序" prop="sortNum">
        <el-input v-model="form.sortNum" placeholder="请输入排序" />
      </el-form-item>
      <el-form-item class="mar0" label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          :rows="4"
          type="textarea"
          placeholder="请选择备注"
        />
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
    disposeFieldId: undefined,
    remark: undefined,
    disposeWay: undefined,
    sortNum: undefined,
    status: 0,
    sortNum: undefined,
  },
  rules: {
    fieldName: [{ required: true, message: "请选择字段", trigger: "change" }],
    remark: [
      {
        required: true,
        pattern: /^\S*$/,
        message: "请不要输入空格",
        trigger: "blur",
      },
      { required: true, message: "请选择备注", trigger: "blur" },
    ],
    sortNum: [{ required: true, message: "请输入排序", trigger: "blur" }],
    status: [{ required: true, message: "请选择状态", trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

//开启弹窗
function opendialog(row, disposeWay) {
  getFieldNameList();
  title.value = row ? "编辑字段" : "新增字段";
  exType.value = row ? 1 : 0;
  form.value.disposeWay = disposeWay;
  open.value = true;
  if (row) {
    form.value = row;
  }
}

//获取字段名称
function getFieldNameList() {
  let req = {
    disposeWay: route.query.disposeWay,
  };
  getFieldName(req).then((res) => {
    optionalFieldList.value = res.data;
  });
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
          proxy.$modal.msgSuccess("操作成功");
          cancel();
          emit("getList");
        })
        .finally(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}

watch(
  () => form.value.fieldName,
  (value) => {
    if (value) {
      let filterArr = optionalFieldList.value.filter((item) => item.info == value);
      filterArr.forEach((item) => {
        form.value.disposeFieldId = item.code;
      });
    }
  }
);

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    disposeStageId: route.params.id,
    disposeFieldId: undefined,
    dictId: undefined,
    fieldName: undefined,
    remark: undefined,
    status: 0,
    sortNum: undefined,
  };
  proxy.$refs["uploadRef"]?.clearFiles();
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped></style>
