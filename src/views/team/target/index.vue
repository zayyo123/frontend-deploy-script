<template>
  <div class="app-container">
    <el-form class="form-content mt20" :model="queryParams" ref="queryRef" :inline="true" label-width="82px">
      <el-form-item label="机构名称" prop="teamName">
        <el-input v-model="queryParams.teamName" placeholder="请输入机构名称" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item class="mar0" label="机构类别">
        <el-select style="width: 260px" v-model="queryParams.teamLevelType" placeholder="请选择" @focus="getTeamOptions"
          @change="changeCategory" clearable>
          <el-option v-for="(item, index) in teamOptions" :key="index" :label="item.teamType" :value="item.teamType" />
        </el-select>
        <el-select v-model="queryParams.teamType" style="width: 260px" placeholder="请选择" clearable>
          <el-option v-for="(item, index) in lawyerOptions" :key="index" :label="item" :value="item"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="项目" prop="packageNameList">
        <el-select v-model="packageNameList" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
          multiple collapse-tags collapse-tags-tooltip @change="changePackageName" style="width: 240px">
          <el-option v-for="item in backList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作人" prop="createBy">
        <el-input v-model="queryParams.createBy" placeholder="请输入操作人" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="操作时间" prop="createTime">
        <el-date-picker v-model="queryParams.createTime" value-format="YYYY-MM-DD" style="width: 240px" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" clearable />
      </el-form-item>
      <el-form-item label="更新人" prop="updateBy">
        <el-input v-model="queryParams.updateBy" placeholder="请输入更新人" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="更新时间" prop="updateTime">
        <el-date-picker v-model="queryParams.updateTime" value-format="YYYY-MM-DD" style="width: 240px" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" clearable />
      </el-form-item>
      <el-form-item label="月份" prop="targetTime">
        <el-date-picker v-model="queryParams.targetTime" value-format="YYYY-MM" type="month" placeholder="请选择月份"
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
      <el-button type="primary" icon="Edit" @click="inlineEditTargetMoney ? cancelInlineEdit() : handleEditTarget()"
        :disabled="single && !inlineEditTargetMoney">
        {{ inlineEditTargetMoney ? "取消" : "编辑目标" }}
      </el-button>
      <el-button type="primary" icon="Download" @click="handleExport" :disabled="single">导出</el-button>
    </div>

    <el-row class="mb8">
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :disabled="dataList.length === 0">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
          :indeterminate="item.indeterminate" />
      </el-checkbox-group>
      &nbsp;&nbsp;
      &nbsp;&nbsp;
      &nbsp;&nbsp;
      <el-radio-group v-model="isMaintain">
        <el-radio :value="1">已维护目标</el-radio>
        <el-radio :value="2">未维护目标</el-radio>
        <el-radio :value="3">全部</el-radio>
      </el-radio-group>
    </el-row>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="机构ID" align="center" key="teamId" prop="teamId" width="100" />
      <el-table-column label="机构名称" align="center" key="teamName" prop="teamName" width="180" show-overflow-tooltip />
      <el-table-column label="机构类型" align="center" key="teamTypeName" prop="teamTypeName" show-overflow-tooltip />
      <el-table-column label="项目名称" align="center" key="packageName" prop="packageName" show-overflow-tooltip />
      <el-table-column label="导入批次号" align="center" key="batchNum" prop="batchNum" width="140" show-overflow-tooltip />
      <el-table-column label="月份" align="center" key="targetTime" prop="targetTime" width="120" />
      <el-table-column label="委案户数" align="center" key="caseNum" prop="caseNum" width="120" />
      <el-table-column label="目标金额" align="center" key="targetMoney" prop="targetMoney" width="160">
        <template #default="{ row }">
          <template v-if="isRowEditing(row)">
            <el-input v-model="targetMoneyDraft[getRowId(row)]" size="small" style="width: 140px" placeholder="请输入"
              :disabled="!!savingTargetMoney[getRowId(row)]" @blur="() => handleTargetMoneyBlur(row)">
              <template #append>元</template>
            </el-input>
          </template>
          <template v-else>
            <span v-if="row.targetMoney">
              {{ targetMoneyFormat(row.targetMoney) }}
            </span>
            <span v-else-if="row.targetMoney == 0.00">
              {{ 0 }}
            </span>
            <span v-else>
              -
            </span>
          </template>
        </template>
      </el-table-column>
      <el-table-column label="邮件下发月回款目标" align="center" key="targetMoneyLock" prop="targetMoneyLock" width="160">
        <template #default="{ row }">
          {{ (row.targetMoneyLock && row.targetMoneyLock != 0) ? proxy.formatAmountWithComma(row.targetMoneyLock || 0) :
            '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作人" align="center" key="createBy" prop="createBy" />
      <el-table-column label="操作时间" align="center" key="createTime" prop="createTime" width="180" />
      <el-table-column label="更新人" align="center" key="updateBy" prop="updateBy" />
      <el-table-column label="更新时间" align="center" key="updateTime" prop="updateTime" width="180" />
      <el-table-column label="操作" align="center" key="action" width="100" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="['team:target:delete']" link type="primary" size="small"
            @click="handleDeleteTarget(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 批量导入弹框 -->
    <BatchImport ref="batchImportRef" @success="handleImportSuccess" />

    <!-- 邮件发送弹框 -->
    <EmailSend ref="emailSendRef" @success="handleEmailSuccess" />
  </div>
</template>

<script setup name="TeamTarget">
import {
  selectTargetsList,
  selectTargetsCount,
  exportTargetsData,
  batchUpdateTargets,
  selectDictData,
  deleteTargets
} from "@/api/team/team";
import { ref } from "vue";
import { getPackageNameList } from "@/api/assets/zccasemanage";
import BatchImport from "./dialog/batchImport.vue";
import EmailSend from "./dialog/emailSend.vue";

const { proxy } = getCurrentInstance();
const router = useRouter();
const teamOptions = ref([]);
const lawyerOptions = ref([]);
const targetMoneyFormat = (value) => {
  if (value === undefined || value === null || value === "") return "";
  const str = String(value).trim();
  // 只取小数点前的整数部分（兼容 "15,000.85" 这类千分位）
  const normalized = str.replace(/,/g, "");
  const match = normalized.match(/^(-?\d+)(?:\.\d+)?$/);
  return match ? match[1] : "";
}
//表格参数
const total = ref(0);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  teamName: undefined,
  teamTypeName: undefined,
  createBy: undefined,
  createTime: undefined,
  updateBy: undefined,
  updateTime: undefined,
  targetTime: undefined,
  allQuery: false,
  ids: undefined,
  packageNameList: undefined,
});

//表单参数
const dataList = ref([]);
const selectedArr = ref([]); //列表选中集合
const single = ref(true); //操作栏是否可操作
const ids = ref([]);
const multipleTableRef = ref(null);

const checkedType = ref([]);
const isMaintain = ref(3);
const checkStatus = ref([
  { label: "本页选中", indeterminate: false },
  { label: "搜索结果全选", indeterminate: false },
]);

// 项目（资产包）筛选
const packageNameList = ref([]);
const backList = ref([]);

// 机构类型选项
const teamTypeOptions = ref([]);

// 表格内联编辑目标金额
const inlineEditTargetMoney = ref(false);
const editingIds = ref([]);
const targetMoneyDraft = reactive({});
const targetMoneyOrigin = reactive({});
const savingTargetMoney = reactive({});

// 批量导入
const batchImportRef = ref(null);

// 邮件发送
const emailSendRef = ref(null);

//获取列表数据
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.assetManageIdsStr = packageNameList.value?.join(",");
  req.isMaintain = isMaintain.value;
  delete req.packageNameList;
  delete req.ids
  if (queryParams.value.createTime && queryParams.value.createTime.length > 0) {
    req.createTimeStart = queryParams.value.createTime[0];
    req.createTimeEnd = queryParams.value.createTime[1];
  }
  delete req.createTime;
  if (queryParams.value.updateTime && queryParams.value.updateTime.length > 0) {
    req.updateTimeStart = queryParams.value.updateTime[0];
    req.updateTimeEnd = queryParams.value.updateTime[1];
  }
  delete req.updateTime;
  selectTargetsList(req)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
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

//获取机构类别
function getTeamOptions(val) {
  selectDictData()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => { });
}
getTeamOptions();


// 处理机构下拉
const changeCategory = (value) => {
  if (value) {
    resetTeamTree();
    const lawyerArr = teamOptions.value.filter((item) => item.teamType == value);
    lawyerArr.forEach((item) => {
      lawyerOptions.value = item.categoryList;
    });
  } else {
    resetTeamTree();
  }
};
const resetTeamTree = () => {
  lawyerOptions.value = [];
  queryParams.value.teamType = undefined;
};
//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString()
}
//获取资产包
function getPackList() {
  getPackageNameList().then(res => {
    for (const key in res.data) {
      if (Object.prototype.hasOwnProperty.call(res.data, key)) {
        backList.value.push({
          id: key,
          name: res.data[key]
        });
      }
    }
  })
}
getPackList();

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
    teamTypeName: undefined,
    createBy: undefined,
    createTime: undefined,
    updateBy: undefined,
    updateTime: undefined,
    targetTime: undefined,
    allQuery: false,
    ids: undefined,
    packageNameList: undefined,
  };
  packageNameList.value = [];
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
  // 勾选仅用于“选中”，不应自动进入/维持编辑态；选择变化就退出编辑态
  if (inlineEditTargetMoney.value) {
    inlineEditTargetMoney.value = false;
    editingIds.value = [];
  }

  if (selectedArr.value.length) {
    // 选择了数据时：不再强制勾选“本页选中”，仅在用户已选择某种模式时更新半选态
    if (queryParams.value.allQuery) {
      checkedType.value = ["搜索结果全选"];
      checkStatus.value[0].indeterminate = false;
      return;
    }

    // 只有当用户手动勾选了“本页选中”时，才展示半选态
    const isPageMode = checkedType.value?.[0] === "本页选中";
    checkStatus.value[0].indeterminate =
      isPageMode &&
      selectedArr.value.length > 0 &&
      selectedArr.value.length < dataList.value.length;
  } else {
    checkedType.value = [];
    checkStatus.value[0].indeterminate = false;
  }
}

function getRowId(row) {
  return row?.id;
}

function isRowEditing(row) {
  const id = getRowId(row);
  if (!inlineEditTargetMoney.value || id == null) return false;
  // 只有“点击编辑按钮时锁定的行”并且“当前仍然勾选着”的行，才进入编辑态
  const stillSelected = selectedArr.value?.some((r) => getRowId(r) === id);
  return stillSelected && editingIds.value.includes(id);
}

function initTargetMoneyDraftFromSelection() {
  selectedArr.value.forEach((row) => {
    const id = getRowId(row);
    if (id == null) return;
    if (targetMoneyDraft[id] === undefined) {
      const v = row?.targetMoney ?? "";
      targetMoneyDraft[id] = v === 0 ? "0" : String(v ?? "");
      targetMoneyOrigin[id] = targetMoneyDraft[id];
    }
  });
}

function handleTargetMoneyBlur(row) {
  const id = getRowId(row);
  if (id == null) return;
  const val = targetMoneyDraft[id];
  const origin = targetMoneyOrigin[id];

  const moneyReg = /^([1-9]\d*|0)(\.\d{1,2})?$/;
  if (val === "" || val == null || !moneyReg.test(String(val))) {
    proxy.$modal.msgWarning("请输入正确金额，最多保留两位小数！");
    targetMoneyDraft[id] = origin ?? "";
    return;
  }

  if (String(val) === String(origin ?? "")) return;
  if (savingTargetMoney[id]) return;

  savingTargetMoney[id] = true;
  const data = {
    targetMoney: Number(val),
    ids: [id],
  };
  batchUpdateTargets(data)
    .then(() => {
      proxy.$modal.msgSuccess("保存成功");
      targetMoneyOrigin[id] = String(val);
      // 同步当前表格显示（避免刷新导致选中态丢失）
      row.targetMoney = val;
      // 保存成功后：退出当前行编辑态
      editingIds.value = editingIds.value.filter((x) => x !== id);
      if (editingIds.value.length === 0) {
        inlineEditTargetMoney.value = false;
      }
    })
    .catch(() => {
      targetMoneyDraft[id] = origin ?? "";
    })
    .finally(() => {
      savingTargetMoney[id] = false;
    });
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

// 删除目标
function handleDeleteTarget(row) {
  proxy.$modal.confirm("是否确认删除该目标?").then(() => {
    deleteTargets({ ids: [row.id] }).then(() => {
      proxy.$modal.msgSuccess("删除成功");
      getList();
    }).catch(() => {
      proxy.$modal.msgError("删除失败");
    });
  });
}

// 邮件发送
function handleSendEmail() {
  if (selectedArr.value.length === 0) {
    proxy.$modal.msgWarning("请选择要发送邮件的数据");
    return;
  }
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.assetManageIdsStr = packageNameList.value?.join(",");
  delete req.packageNameList;
  if (queryParams.value.createTime && queryParams.value.createTime.length > 0) {
    req.createTimeStart = queryParams.value.createTime[0];
    req.createTimeEnd = queryParams.value.createTime[1];
  }
  delete req.createTime;
  if (queryParams.value.updateTime && queryParams.value.updateTime.length > 0) {
    req.updateTimeStart = queryParams.value.updateTime[0];
    req.updateTimeEnd = queryParams.value.updateTime[1];
  }
  delete req.updateTime;
  emailSendRef.value.openDialog({
    ids: ids.value,
    allQuery: req.allQuery,
    isMaintain: isMaintain.value,
    ...req,
  });
}

// 邮件发送成功回调
function handleEmailSuccess() {
}

// 编辑目标
function handleEditTarget() {
  if (selectedArr.value.length === 0) {
    proxy.$modal.msgWarning("请选择要编辑的数据");
    return;
  }
  inlineEditTargetMoney.value = true;
  editingIds.value = [...ids.value];
  initTargetMoneyDraftFromSelection();
}

function cancelInlineEdit() {
  inlineEditTargetMoney.value = false;
  editingIds.value = [];
}

// 导出
function handleExport() {
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.assetManageIdsStr = packageNameList.value?.join(",");
  delete req.packageNameList;
  if (queryParams.value.createTime && queryParams.value.createTime.length > 0) {
    req.createTimeStart = queryParams.value.createTime[0];
    req.createTimeEnd = queryParams.value.createTime[1];
  }
  delete req.createTime;
  if (queryParams.value.updateTime && queryParams.value.updateTime.length > 0) {
    req.updateTimeStart = queryParams.value.updateTime[0];
    req.updateTimeEnd = queryParams.value.updateTime[1];
  }
  delete req.updateTime;
  const data = {
    ids: ids.value,
    allQuery: req.allQuery,
    isMaintain: isMaintain.value,
    ...req,
  };
  proxy.$modal
    .confirm("是否确认导出选中的机构目标数据?")
    .then(() => {
      loading.value = true;
      return exportTargetsData(data);
    })
    .then((response) => {
      const a = document.createElement('a');
      a.href = window.URL.createObjectURL(new Blob([response]));
      a.download = '机构目标数据.xlsx';
      a.click();
      window.URL.revokeObjectURL(a.href);
      a.remove();
    })
    .finally(() => {
      loading.value = false;
    });
}

watch(() => isMaintain.value, (newval) => {
  getList();
});

//监听选择发生改变
watch(dataList, (newval, preval) => {
  nextTick(() => {
    const type = checkedType.value?.[0];
    if (type === "本页选中" || type === "搜索结果全选") {
      multipleTableRef.value?.toggleAllSelection();
    } else {
      multipleTableRef.value?.clearSelection?.();
    }
  });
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
