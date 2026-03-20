<template>
  <el-dialog title="导出" v-model="open" width="750px" :before-close="cancel" append-to-body>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="78px">
      <el-form-item label="导出字段" prop="headers">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="handleCheckAllChange">全选</el-checkbox>
        <el-checkbox-group v-model="form.headers" @change="handleHeadChange">
          <el-row>
            <el-col :span="6" v-for="item in headerArr" :key="item">
              <el-checkbox :label="item">{{ item }}</el-checkbox>
            </el-col>
          </el-row>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="subloading" @click="submit">导出</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import {getExportCaseHeaders } from "@/api/assets/preallocation/allocationpool.js";
import {blobToOriginalData} from "@/utils/common";
const { proxy } = getCurrentInstance();

const props = defineProps({
  query: {
    type: Object,
  },
  caseIds: {
    type: Array,
  },
  checkedType: {
    type: String,
  },
});

const open = ref(false);
const checkAll = ref(false);
const isIndeterminate = ref(false);
const headerArr = ref([]);
const subloading = ref(false);
const rangfiles = [
  "clientOverdueStart",
  "entrustingCaseDate",
  "returnCaseDate",
  "allocatedTime",
];
const data = reactive({
  form: {
  },
  rules: {
    headers: [{ required: true, message: "请勾选导出字段", trigger: "blur" }],
  },
});
const { form, rules } = toRefs(data);

//打开弹窗
async function opendialog() {
  reset();
    if (props.caseIds.length === 0) {
      proxy.$modal.msgWarning("请选择案件");
      return false;
    }
    if (props.checkedType === "本页选中" || props.checkedType === undefined) {
      form.value.caseIds = props.caseIds;
      form.value.allQuery = false;
    } else {
      let querydata = JSON.parse(JSON.stringify(props.query));
      delete querydata.pageNum;
      delete querydata.pageSize;
      // 工单类型：列表页 queryParams 默认带 ticketType: []，导出时为空就不传；有值则转字符串
      if (Array.isArray(querydata.ticketType)) {
        querydata.ticketType = querydata.ticketType.length
          ? querydata.ticketType.join(",")
          : undefined;
      }
      form.value.queryParams = proxy.addFieldsRange(querydata, rangfiles);
      form.value.allQuery = true;
    }

  await getExportCaseHeaders().then((res) => {
    headerArr.value = res.data;
  });

  open.value = true;
}

//全选
function handleCheckAllChange(val) {
  form.value.headers = val ? headerArr.value : [];
  isIndeterminate.value = false;
}

//复选框勾选
function handleHeadChange(value) {
  const checkedCount = value.length;
  checkAll.value = checkedCount === headerArr.value.length;
  isIndeterminate.value = checkedCount > 0 && checkedCount < headerArr.length;
}

//导出案件
async function exportCaseFun(req) {
  let data = {}
  if (req.queryParams) {
    data.queryParam = req.queryParams,
      data.headers = req.headers,
      data.allQuery = true
  } else {
    data = req
  }
  const result = await proxy.downloadforjson(
    "/caseManage/allocation/exportCase",
    { ...data },
    `预分案池案件_${new Date().getTime()}.xlsx`
  );

  blobToOriginalData(result).then(array => {
    open.value = false;
    proxy.$modal.alertWarning(
        `此导出操作已成功提交，请前往导出日志查看导出结果!
         任务文件名称：${array.data}`
    )
  }).catch(error => {
    proxy.$modal.alertWarning(`此导出操作已成功提交，请前往导出日志查看导出结果!`)
    console.error('转换出错：', error);
  });
}


//提交导出
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      exportCaseFun(form.value);
    }
  });
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    caseIds: undefined,
    headers: undefined,
    batchNum: undefined,
    headers: undefined,
    recordDate: undefined,
    queryParam: undefined,
  };
  checkAll.value = false;
  isIndeterminate.value = false;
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

<style scoped></style>
