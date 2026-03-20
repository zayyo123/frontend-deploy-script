<template>
  <el-dialog :title="title" v-model="open" width="750px" :before-close="cancel" append-to-body>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="78px">
      <el-form-item v-if="exType == '3' || exType == '4'" label="批次号" prop="batchNum">
        <el-select v-model="form.batchNum" placeholder="请选择批次号" style="width: 240px">
          <el-option v-for="item in batchs" :key="item" :label="item" :value="item"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="exType == '1' || exType == '4'" label="催记日期" prop="time">
        <el-date-picker v-model="form.time" type="daterange" range-separator="-" start-placeholder="开始日期"
          end-placeholder="结束日期" value-format="YYYY-MM-DD" style="width: 240px" />
      </el-form-item>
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
import {
  getExportCaseHeaders,
  getExportUrgeRecordHeaders,
  getCaseBatchNumOption,
} from "@/api/assets/casemanage.js";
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

const exType = ref("");

const title = ref("");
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
    time: []
  },
  rules: {
    headers: [{ required: true, message: "请勾选导出字段", trigger: "blur" }],
    batchNum: [{ required: true, message: "请选择批次号", trigger: "change" }],
    time: [{ required: true, message: "请选择催记日期", trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

const batchs = ref([]);

//打开弹窗
async function opendialog(type) {
  reset();
  exType.value = type;
  const titles = ["导出案件", "导出催记", "", "导出案件（按批次）", "导出催记（按批次）"];
  title.value = titles[type];

  if (type === "0" || type === "1") {
    if (props.caseIds.length === 0) {
      proxy.$modal.msgWarning("请选择案件");
      return false;
    }
    if (props.checkedType === "本页选中" || props.checkedType === undefined) {
      form.value.caseIds = props.caseIds;
    } else {
      let querydata = JSON.parse(JSON.stringify(props.query));
      delete querydata.pageNum;
      delete querydata.pageSize;
      form.value.queryParams = proxy.addFieldsRange(querydata, rangfiles);
    }
  }

  //批次号
  if (type === "3" || type === "4") {
    await getCaseBatchNumOption().then((res) => {
      batchs.value = res.data;
    });
  }

  //复选框字段
  if (type === "0" || type === "3") {
    await getExportCaseHeaders().then((res) => {
      headerArr.value = res.data;
    });
  } else {
    await getExportUrgeRecordHeaders().then((res) => {
      headerArr.value = res.data;
    });
  }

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
async function exportCase(req) {
  let data = {}
  if (req.queryParams) {
    data.queryParam = JSON.parse(JSON.stringify(req.queryParams));
    data.headers = req.headers
    
    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (data.queryParam.caseId) {
      data.queryParam.caseIdsArr = data.queryParam.caseId.split(',').filter(id => id.trim()).join(',');
      delete data.queryParam.caseId;
    }
  } else {
    data = JSON.parse(JSON.stringify(req));
    
    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (data.caseId) {
      data.caseIdsArr = data.caseId.split(',').filter(id => id.trim()).join(',');
      delete data.caseId;
    }
  }
  const result = await proxy.downloadforjson(
    "caseManage/case/download/exportCase",
    { ...data },
    `案件数据_${new Date().getTime()}.xlsx`
  );

  blobToOriginalData(result).then(array => {
    open.value = false;
    proxy.$modal.alertWarning(
        `此导出操作已成功提交，请前往导出日志查看导出结果!\n
         任务文件名称：${array.data}`
    )
  }).catch(error => {
    proxy.$modal.alertWarning(`此导出操作已成功提交，请前往导出日志查看导出结果!`)
    console.error('转换出错：', error);
  });
}

//导出案件(批次)
async function exportCaseByBatchNum(req) {
  const result = await proxy.downloadforjson(
    "caseManage/case/download/exportCaseByBatchNum",
    { ...req },
    `案件数据(批次)_${new Date().getTime()}.xlsx`
  );

  blobToOriginalData(result).then(array => {

    open.value = false;
    proxy.$modal.alertWarning(
        `此导出操作已成功提交，请前往导出日志查看导出结果!\n
         任务文件名称：${array.data}`
    )
  }).catch(error => {
    proxy.$modal.alertWarning(`此导出操作已成功提交，请前往导出日志查看导出结果!`)
    console.error('转换出错：', error);
  });
}

//导出催记
async function exportUrgeRecord(req) {
  let data = {}
  if (req.queryParams) {
    data.queryParam = JSON.parse(JSON.stringify(req.queryParams));
    data.headers = req.headers,
    data.recordDate1 = req.recordDate1,
    data.recordDate2 = req.recordDate2
    
    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (data.queryParam.caseId) {
      data.queryParam.caseIdsArr = data.queryParam.caseId.split(',').filter(id => id.trim()).join(',');
      delete data.queryParam.caseId;
    }
  } else {
    data = JSON.parse(JSON.stringify(req));
    
    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (data.caseId) {
      data.caseIdsArr = data.caseId.split(',').filter(id => id.trim()).join(',');
      delete data.caseId;
    }
  }
  const result = await proxy.downloadforjson(
    "caseManage/case/download/exportUrgeRecord",
    { ...data },
    `催记记录_${new Date().getTime()}.xlsx`
  );

  blobToOriginalData(result).then(array => {

    open.value = false;
    proxy.$modal.alertWarning(
        `此导出操作已成功提交，请前往导出日志查看导出结果!\n
         任务文件名称：${array.data}`
    )
  }).catch(error => {
    proxy.$modal.alertWarning(`此导出操作已成功提交，请前往导出日志查看导出结果!`)
    console.error('转换出错：', error);
  });
}

//导出催记(批次)
async function exportUrgeRecordByBatchNum(req) {
  const result = await proxy.downloadforjson(
    "caseManage/case/download/exportUrgeRecordByBatchNum",
    { ...req },
    `催记记录(批次)_${new Date().getTime()}.xlsx`
  );

  blobToOriginalData(result).then(array => {

    open.value = false;
    proxy.$modal.alertWarning(
        `此导出操作已成功提交，请前往导出日志查看导出结果!\n
         任务文件名称：${array.data}`
    )
  }).catch(error => {
    proxy.$modal.alertWarning(`此导出操作已成功提交，请前往导出日志查看导出结果!`)
    console.error('转换出错：', error);
  });
}

//提交导出
function submit() {
  const reqs = [
    exportCase,
    exportUrgeRecord,
    "",
    exportCaseByBatchNum,
    exportUrgeRecordByBatchNum,
  ];
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      if (form.value.time) {
        form.value.recordDate1 = form.value.time[0] + ' 00:00:00';
        form.value.recordDate2 = form.value.time[1] + ' 00:00:00';
      }
      reqs[exType.value](proxy.addFieldsRange(form.value, ["recordDate"]));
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
    time: []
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
