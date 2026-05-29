<template>
  <el-dialog :title="title" v-model="open" width="750px" :before-close="cancel" append-to-body>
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
import { getExportThirdPartyCaseHeaders } from "@/api/assets/casemanage.js";
import { blobToOriginalData } from "@/utils/common";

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

const title = ref("导出");
const open = ref(false);
const checkAll = ref(false);
const isIndeterminate = ref(false);
const headerArr = ref([]);
const subloading = ref(false);

const data = reactive({
  form: {
    time: [],
  },
  rules: {
    headers: [{ required: true, message: "请勾选导出字段", trigger: "blur" }],
  },
});
const { form, rules } = toRefs(data);

/** 打开导出弹窗 */
async function opendialog() {
  reset();
  const isSearchAll = props.checkedType === "搜索结果全选";
  if (!isSearchAll && props.caseIds.length === 0) {
    proxy.$modal.msgWarning("请选择案件");
    return false;
  }
  if (!isSearchAll) {
    form.value.caseIds = props.caseIds;
  } else {
    const querydata = JSON.parse(JSON.stringify(props.query || {}));
    delete querydata.pageNum;
    delete querydata.pageSize;
    form.value.queryParams = querydata;
  }

  const res = await getExportThirdPartyCaseHeaders();
  headerArr.value = res.data || [];
  open.value = true;
}

function handleCheckAllChange(val) {
  form.value.headers = val ? headerArr.value : [];
  isIndeterminate.value = false;
}

function handleHeadChange(value) {
  const checkedCount = value.length;
  checkAll.value = checkedCount === headerArr.value.length;
  isIndeterminate.value = checkedCount > 0 && checkedCount < headerArr.value.length;
}

function buildExportBody(req) {
  const time = req.time || [];
  const body = {
    headers: req.headers,
    time,
    recordDate1: "",
    recordDate2: "",
  };
  if (time.length === 2 && time[0] && time[1]) {
    body.recordDate1 = `${time[0]} 00:00:00`;
    body.recordDate2 = `${time[1]} 00:00:00`;
  }
  if (req.queryParams) {
    body.queryParam = JSON.parse(JSON.stringify(req.queryParams));
    if (body.queryParam.caseId) {
      body.queryParam.caseIdsArr = body.queryParam.caseId
        .split(",")
        .filter((id) => id.trim())
        .join(",");
      delete body.queryParam.caseId;
    }
  } else {
    body.caseIds = req.caseIds;
  }
  return body;
}

/** 第三方案件导出 */
async function exportThirdPartyCase(req) {
  const data = buildExportBody(req);
  const result = await proxy.downloadforjson(
    "caseManage/case/download/exportThirdPartyCase",
    data,
    `第三方案件_${new Date().getTime()}.xlsx`
  );

  return blobToOriginalData(result)
    .then((array) => {
      open.value = false;
      proxy.$modal.alertWarning(
        `此导出操作已成功提交，请前往导出日志查看导出结果!
任务文件名称：${array.data}`
      );
    })
    .catch((error) => {
      proxy.$modal.alertWarning("此导出操作已成功提交，请前往导出日志查看导出结果!");
      console.error("转换出错：", error);
    });
}

function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      subloading.value = true;
      exportThirdPartyCase(form.value).finally(() => {
        subloading.value = false;
      });
    }
  });
}

function reset() {
  proxy.resetForm("formRef");
  form.value = {
    caseIds: undefined,
    headers: undefined,
    queryParams: undefined,
    time: [],
  };
  checkAll.value = false;
  isIndeterminate.value = false;
}

function cancel() {
  reset();
  open.value = false;
}

defineExpose({
  opendialog,
});
</script>

<style scoped></style>
