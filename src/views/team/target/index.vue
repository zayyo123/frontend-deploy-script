<template>
  <div class="app-container">
    <el-form class="form-content mt20" :model="queryParams" ref="queryRef" :inline="true" label-width="82px">
      <el-form-item label="机构名称" prop="teamName">
        <el-input v-model="queryParams.teamName" placeholder="请输入机构名称" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="机构类型" prop="teamType">
        <el-select v-model="queryParams.teamType" placeholder="请选择机构类型" clearable style="width: 240px">
          <el-option v-for="item in teamTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="项目" prop="projectName">
        <el-input v-model="queryParams.projectName" placeholder="请输入或选择项目" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="操作人" prop="operator">
        <el-input v-model="queryParams.operator" placeholder="请输入操作人" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="操作时间" prop="operateTime">
        <el-date-picker v-model="queryParams.operateTime" value-format="YYYY-MM-DD" style="width: 240px"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" clearable />
      </el-form-item>
      <el-form-item label="更新人" prop="updater">
        <el-input v-model="queryParams.updater" placeholder="请输入更新人" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="更新时间" prop="updateTime">
        <el-date-picker v-model="queryParams.updateTime" value-format="YYYY-MM-DD" style="width: 240px" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" clearable />
      </el-form-item>
      <el-form-item label="月份" prop="month">
        <el-date-picker v-model="queryParams.month" value-format="YYYY-MM" type="month" placeholder="请选择月份"
          style="width: 240px" clearable />
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">查询</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <div class="mb20">
      <el-button type="primary" icon="Plus" @click="handleBatchEdit">批量导入</el-button>
      <el-button type="primary" icon="Message" @click="handleSendEmail" :disabled="single">邮件发送</el-button>
      <el-button type="primary" icon="Edit" @click="handleEditTarget" :disabled="single">编辑目标</el-button>
      <el-button type="primary" icon="Download" @click="handleExport" :disabled="single">导出</el-button>
    </div>

    <el-row class="mb8">
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :disabled="dataList.length === 0">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
          :indeterminate="item.indeterminate" />
      </el-checkbox-group>
    </el-row>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="机构ID" align="center" key="teamId" prop="teamId" width="100" />
      <el-table-column label="机构名称" align="center" key="teamName" prop="teamName" width="180" show-overflow-tooltip />
      <el-table-column label="机构类型" align="center" key="teamType" prop="teamType">
        <template #default="{ row }">
          <span v-if="row.teamLevelType && row.teamType">
            {{ row.teamLevelType }} - {{ row.teamType }}
          </span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column label="项目" align="center" key="projectName" prop="projectName" show-overflow-tooltip />
      <el-table-column label="月份" align="center" key="month" prop="month" width="120" />
      <el-table-column label="月回款目标" align="center" key="monthTarget" prop="monthTarget" width="160">
        <template #default="{ row }">
          {{ row.monthTarget ? proxy.formatAmountWithComma(row.monthTarget) : '0' }}
        </template>
      </el-table-column>
      <el-table-column label="操作人" align="center" key="operator" prop="operator" />
      <el-table-column label="操作时间" align="center" key="operateTime" prop="operateTime" width="180" />
      <el-table-column label="更新人" align="center" key="updater" prop="updater" />
      <el-table-column label="更新时间" align="center" key="updateTime" prop="updateTime" width="180" />
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 编辑目标弹框 -->
    <el-dialog v-model="editDialogVisible" title="编辑目标" width="500px" :close-on-click-modal="false">
      <el-form :model="editForm" :rules="editRules" ref="editFormRef" label-width="120px">
        <el-form-item label="月回款目标:" prop="monthTarget">
          <el-input v-model="editForm.monthTarget" placeholder="请输入月回款目标" style="width: 100%">
            <template #append>元</template>
          </el-input>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitEditTarget" :loading="submitLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量导入弹框 -->
    <BatchImport ref="batchImportRef" @success="handleImportSuccess" />

    <!-- 邮件发送弹框 -->
    <EmailSend ref="emailSendRef" @success="handleEmailSuccess" />
  </div>
</template>

<script setup name="TeamTarget">
import { checkPermi } from "@/utils/permission";
import {
  selectTargetsList,
  selectTargetsCount,
  exportTargets,
  batchUpdateTargets,
  selectDictData
} from "@/api/team/team";
import BatchImport from "./dialog/batchImport.vue";
import EmailSend from "./dialog/emailSend.vue";

const { proxy } = getCurrentInstance();
const router = useRouter();

//表格参数
const total = ref(0);
const loading = ref(false);
const submitLoading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  teamName: undefined,
  teamType: undefined,
  projectName: undefined,
  operator: undefined,
  operateTime: undefined,
  updater: undefined,
  updateTime: undefined,
  month: undefined,
  allQuery: false,
  ids: undefined,
});

//表单参数
const dataList = ref([]);
const selectedArr = ref([]); //列表选中集合
const single = ref(true); //操作栏是否可操作
const ids = ref([]);
const multipleTableRef = ref(null);

const checkedType = ref(["本页选中"]);
const checkStatus = ref([
  { label: "本页选中", indeterminate: false },
  { label: "搜索结果全选", indeterminate: false },
]);

// 机构类型选项
const teamTypeOptions = ref([]);

// 编辑目标弹框
const editDialogVisible = ref(false);
const editFormRef = ref(null);
const editForm = ref({
  monthTarget: undefined,
});
const editRules = ref({
  monthTarget: [
    {
      required: true,
      pattern: /^([1-9]\d*|0)(\.\d{1,2})?$/,
      message: "请输入正确金额，最多保留两位小数！",
      trigger: ["blur", "change"],
    },
  ],
});

// 批量导入
const batchImportRef = ref(null);

// 邮件发送
const emailSendRef = ref(null);

const rangFields = ["operateTime", "updateTime"];

//获取列表数据
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  selectTargetsList(proxy.addFieldsRange(req, rangFields))
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
  dataList.value = [{}];
}
getList();

//获取机构类型
function getTeamTypeOptions() {
  selectDictData()
    .then((res) => {
      teamTypeOptions.value = res.data.map(item => ({
        label: item.teamType,
        value: item.teamType
      }));
    })
    .catch(() => { });
}
getTeamTypeOptions();

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    teamName: undefined,
    teamType: undefined,
    projectName: undefined,
    operator: undefined,
    operateTime: undefined,
    updater: undefined,
    updateTime: undefined,
    month: undefined,
    allQuery: false,
    ids: undefined,
  };
  getList();
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else if (checkedType.value?.[0] == "搜索结果全选") {
    nextTick(() => {
      dataList.value.length > 0 &&
        dataList.value.map((item) => {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        });
    });
  } else {
    dataList.value.length > 0 &&
      dataList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
  } else {
    queryParams.value.allQuery = false;
  }
}

//选择列表
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
  selectedArr.value = selection;
  single.value = !(selection.length > 0);
  queryParams.value.ids = ids.value;

  if (selectedArr.value.length) {
    //选择了数据时
    checkedType.value = queryParams.value.allQuery ? ["搜索结果全选"] : ["本页选中"];
    checkStatus.value.map((item) => {
      //全选/半选样式变化
      if (item.label === checkedType.value[0]) {
        item.indeterminate =
          selectedArr.value.length > 0 &&
          selectedArr.value.length < dataList.value.length;
      }
    });
  } else {
    checkedType.value = [];
  }
}

//表格行能否选择
function checkSelectable() {
  if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
    return true;
  } else {
    return false;
  }
}

// 批量导入
function handleBatchEdit() {
  batchImportRef.value.openDialog();
}

// 导入成功回调
function handleImportSuccess() {
  getList();
}

// 邮件发送
function handleSendEmail() {
  if (selectedArr.value.length === 0) {
    proxy.$modal.msgWarning("请选择要发送邮件的数据");
    return;
  }
  emailSendRef.value.openDialog(selectedArr.value);
}

// 邮件发送成功回调
function handleEmailSuccess() {
  proxy.$modal.msgSuccess("邮件发送成功");
}

// 编辑目标
function handleEditTarget() {
  if (selectedArr.value.length === 0) {
    proxy.$modal.msgWarning("请选择要编辑的数据");
    return;
  }
  editForm.value = {
    monthTarget: undefined,
  };
  editDialogVisible.value = true;
}

// 提交编辑目标
function submitEditTarget() {
  proxy.$refs["editFormRef"].validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      const data = {
        ids: queryParams.value.allQuery ? undefined : ids.value,
        allQuery: queryParams.value.allQuery,
        monthTarget: editForm.value.monthTarget,
        ...proxy.addFieldsRange(queryParams.value, rangFields)
      };
      batchUpdateTargets(data)
        .then((res) => {
          proxy.$modal.msgSuccess("编辑成功");
          editDialogVisible.value = false;
          getList();
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}

// 导出
function handleExport() {
  const data = {
    ids: queryParams.value.allQuery ? undefined : ids.value,
    allQuery: queryParams.value.allQuery,
    ...proxy.addFieldsRange(queryParams.value, rangFields)
  };
  proxy.$modal
    .confirm("是否确认导出选中的机构目标数据?")
    .then(() => {
      loading.value = true;
      return exportTargets(data);
    })
    .then((response) => {
      proxy.download(response, "机构目标数据.xlsx");
    })
    .finally(() => {
      loading.value = false;
    });
}

//监听选择发生改变
watch(dataList, (newval, preval) => {
  multipleTableRef.value.toggleAllSelection();
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0];
    if (!checkedType.value[0] || checkedType.value[0] == "本页选中") {
      queryParams.value.ids = ids.value;
    } else {
      delete queryParams.value.ids;
    }
  });
});
</script>

<style scoped lang="scss">
.text-count {
  line-height: 33px;
  font-size: 14px;
  color: #333;
}
</style>
