<template>
  <el-dialog
    title="新增策略"
    v-model="open"
    width="700px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="类别" prop="policyType">
        <el-select
          v-model="form.policyType"
          placeholder="请选择类别"
          clearable
          filterable
          :reserve-keyword="false"
        >
          <el-option
            v-for="item in policyTypeList"
            :key="item.info"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="策略名称" prop="policyName">
        <el-input
          v-model="form.policyName"
          type="text"
          placeholder="请输入策略名称"
          clearable
        />
      </el-form-item>
      <el-form-item class="mar0" label="说明" prop="explain">
        <el-input
          v-model="form.explain"
          type="textarea"
          :rows="4"
          placeholder="请输入说明"
        />
      </el-form-item>
      <el-form-item class="mar0" label="状态" prop="status">
        <el-switch
          class="myswitch"
          v-model="form.status"
          active-color="#2ECC71"
          :active-value="0"
          :inactive-value="1"
          active-text="开"
          inactive-text="关"
        ></el-switch>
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
<script setup name="addStrategy">
import { insertSelective } from "@/api/lawsuit/launch";
//全局属性
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList", "setStrategy"]);
const router = useRouter();
const caseIds = ref([]);
const open = ref(false);
const loading = ref(false);
//状态
const launchList = ref([
  { info: 0, label: "诉讼中" },
  { info: 1, label: "已判决" },
  { info: 2, label: "执行中" },
  { info: 3, label: "终本" },
]);
//表单属性
const data = reactive({
  form: {
    policyName: undefined,
    explain: undefined,
    policyType:undefined,
    status: 0,
  },
  rules: {
    policyType:[{ required: true, message: proxy.pleaseSelect('类别'), trigger: "input" }],
    policyName: [{ required: true, message: proxy.pleaseInput('策略名称'), trigger: "input" }],
    status: [{ required: true, message: proxy.pleaseSelect('状态'), trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);
const policyTypeList = ref([
  {code:0,info:"资产分案"},
  {code:1,info:"审批流"},
  {code:2,info:"减免规则"},
  {code:3,info:"冲减规则"},
  {code:4,info:"资产评估"},
])

//开启弹窗
function opendialog(row) {
  open.value = true;
  if (row) {
    form.value = row;
  }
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
      let req = [];
      emit("setStrategy", form.value);
      // insertSelective(req)
      //   .then((res) => {
      loading.value = false;
      //     proxy.$modal.msgSuccess("操作成功");
      cancel();
      //     emit("getList");
      //     emit('resetCaseIds')
      //   })
      //   .catch(() => {
      //     loading.value = false;
      //   });
    } else {
      loading.value = false;
    }
  });
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    policyType:undefined,
    policyName: undefined,
    explain: undefined,
    status: 0,
  };
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped>
:deep(.el-upload-list__item-file-name) {
  width: 400px;
  text-align: left;
}
</style>
