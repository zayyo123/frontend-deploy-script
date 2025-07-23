<template>
  <el-dialog
    title="选择要设置的停催类型"
    v-model="open"
    width="600px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="40px">
      <el-form-item prop="stopUrgingType">
        <el-select v-model="form.stopUrgingType" style="width: 80%">
         <el-option
            v-for="item in stopUrgingTypeOption"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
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
import { stopUrging } from "@/api/assets/casemanage.js";
const { proxy } = getCurrentInstance();

const props = defineProps({
  checkedType: {
    //本页选中，搜索结果选中
    type: String,
  },
  query: {
    //查询条件
    type: Object,
  },
  selected: {
    //表格选中
    type: Array,
  },
  caseIds: {
    type: Array,
  },
});
const emits = defineEmits(["querylist"]);

const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {
    stopUrgingType: undefined,
  },
  rules: {
    stopUrgingType: [{ required: true, message: "请选择停催类型！", trigger: "change" }],
  },
});

const { form, rules } = toRefs(data);

const stopUrgingTypeOption = ref([
  {
    code:'剩余本金<100',
    info:'剩余本金<100',
  },
  {
    code:'特殊预留',
    info:'特殊预留',
  },
  {
    code:'债务人已死亡',
    info:'债务人已死亡',
  },
  {
    code:'债转前已结清',
    info:'债转前已结清',
  },
  {
    code:'客户年龄<20岁',
    info:'客户年龄<20岁',
  },
  {
    code:'客户投诉',
    info:'客户投诉',
  },
  {
    code:'指导金额<100',
    info:'指导金额<100',
  },
  {
    code:'债权回购',
    info:'债权回购',
  },
  {
    code:'诉讼短信已发送',
    info:'诉讼短信已发送',
  }
]);

//打开弹窗
function opendialog() {
  open.value = true;
}

//提交
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
        let query = JSON.parse(JSON.stringify(props.query));
        delete query.pageNum;
        delete query.pageSize;
        let req = {
          caseIds: props.caseIds,
          queryParams: query,
          allQuery: query.allQuery,
          stopUrgingType: form.value.stopUrgingType
        };
        loading.value = true;
        stopUrging(req).then((res) => { 
          proxy.$modal.msgSuccess(res.msg);
          loading.value = false;
          emits("querylist");
          cancel()
        }).catch(() => {
          loading.value = false;
        });
    }
  });
}

//取消
function cancel() {
  proxy.$refs["formRef"].resetFields();
  form.value = {
    stopUrgingType: undefined
  };
  open.value = false;
}

defineExpose({
  opendialog,
});
</script>

<style scoped></style>
