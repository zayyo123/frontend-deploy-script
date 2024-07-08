<template>
  <el-dialog
    :title="title"
    v-model="open"
    width="650px"
    :before-close="cancel"
    append-to-body
  >
    <el-form
      v-loading="loading"
      :model="form"
      class="mt10"
      label-width="120px"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item class="mar0" label="分类" prop="disposeWay">
        <el-select
          style="width: 100%"
          v-model="form.disposeWay"
          placeholder="请选择分类"
          clearable
          filterable
          :reserve-keyword="false"
        >
          <el-option
            v-for="item in fieldClassifyList"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="类型" prop="fieldType">
        <el-select
          style="width: 100%"
          v-model="form.fieldType"
          placeholder="请选择类型"
          clearable
          filterable
          :reserve-keyword="false"
          @change="changeType()"
        >
          <el-option
            v-for="item in typeList"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="字段名称" prop="fieldName">
        <el-input v-model="form.fieldName" placeholder="请输入字段名称" />
      </el-form-item>
      <el-form-item class="mar0" label="参数配置" prop="must">
        <el-switch
          class="myswitch"
          v-model="form.must"
          :active-value="0"
          :inactive-value="1"
          :disabled="
            ['选择日期', '上传文件', '选择时间', '填写项'].includes(form.fieldType)
          "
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
          <el-radio :label="0">启用</el-radio>
          <el-radio :label="1">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">确 认</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import {
  getDisposeWays,
  getFieldType,
  getDetailInfo,
  addField,
  editField,
} from "@/api/system/field";

//全局属性
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
const router = useRouter();
const caseIds = ref([]);
const open = ref(false);
const loading = ref(false);
//状态
const fieldClassifyList = ref([]);
const typeInfo = ref([addField, editField]);
const exType = ref(0);
const title = ref(undefined);

const typeList = ref([]);
//表单属性
const data = reactive({
  form: {
    disposeWay: undefined,
    fieldType: undefined,
    fieldName: undefined,
    must: 1,
    configStatus: 0,
    remark: undefined,
    status: 0,
  },
  rules: {
    disposeWay: [{ required: true, message: "请选择分类", trigger: "change" }],
    fieldType: [{ required: true, message: "请选择类型", trigger: "change" }],
    fieldName: [
      {
        required: true,
        pattern: /^\S*$/,
        message: "请不要输入空格",
        trigger: "blur",
      },
      { required: true, message: "请选择字段名称", trigger: "blur" },
    ],
    must: [{ required: true, message: "请选择参数配置", trigger: "change" }],
    status: [{ required: true, message: "请选择状态", trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

//开启弹窗
function opendialog(row) {
  reset();
  open.value = true;
  exType.value = row ? 1 : 0;
  title.value = row ? "编辑字段" : "新增字段";
  if (row) {
    form.value.id = row;
    getDetailData();
  }
}

getTypeList();
changeFieldType();

// 获取数据详情
const getDetailData = () => {
  loading.value = true;
  getDetailInfo({ id: form.value.id })
    .then((res) => {
      form.value = res.data;
      form.value.disposeWay = String(form.value.disposeWay);
    })
    .finally(() => {
      loading.value = false;
    });
};

//获取分类
function getTypeList() {
  getDisposeWays().then((res) => {
    fieldClassifyList.value = res.data;
  });
}

// 获取字段类型
function changeFieldType() {
  getFieldType().then((res) => {
    typeList.value = res.data;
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
function changeType() {
  form.value.configStatus = 1;
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    disposeWay: undefined,
    fieldType: undefined,
    fieldName: undefined,
    configStatus: 0,
    must: 1,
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
