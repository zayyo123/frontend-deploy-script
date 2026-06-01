<template>
  <div>
    <el-form class="form-content mt20" :model="queryParams" ref="queryRef" :inline="true" label-width="88px">
      <el-form-item label="操作时间" prop="importTime">
        <el-date-picker
          v-model="queryParams.importTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="操作类型" prop="operationTypeList">
        <el-select
          v-model="operationTypeList"
          placeholder="请选择"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          style="width: 240px"
        >
          <el-option
            v-for="item in operationTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="执行状态" prop="importStart">
        <el-select
          v-model="queryParams.importStart"
          placeholder="请选择"
          clearable
          filterable
          style="width: 200px"
        >
          <el-option
            v-for="item in execStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="assetManageIdList">
        <el-select
          v-model="assetManageIdList"
          placeholder="请选择"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          style="width: 240px"
        >
          <el-option
            v-for="item in packageOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="form-actions">
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row class="mb8 toolbar-row">
      <div class="revoke-hint">
        <CaseSelectionHintTooltip>
          第三方案件撤回说明：操作撤回已推送并已签约、且已逾期天数大于10天的案件，撤回结果是失败，但会在次日零点生效，并把案件的推送状态更新为推送已撤回，请留意观察案件推送状态的变化；
        </CaseSelectionHintTooltip>
      </div>
      <right-toolbar @queryTable="getList" :columns="columns" :types="[2, 3]" />
    </el-row>

    <el-table v-loading="loading" :data="dataList" border stripe>
      <el-table-column label="ID" prop="id" width="80" align="center" v-if="columns[0].visible" />
      <el-table-column
        label="导入批次/文件名称"
        min-width="160"
        align="center"
        show-overflow-tooltip
        v-if="columns[1].visible"
      >
        <template #default="{ row }">{{ rowDisplayName(row) }}</template>
      </el-table-column>
      <el-table-column
        label="操作类型"
        prop="importTypeInfo"
        min-width="120"
        align="center"
        show-overflow-tooltip
        v-if="columns[2].visible"
      />
      <el-table-column
        label="成功数量"
        prop="successNumber"
        min-width="90"
        align="center"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="转让方"
        prop="ownerNames"
        min-width="140"
        align="center"
        show-overflow-tooltip
        v-if="columns[4].visible"
      >
        <template #default="{ row }">{{ row.ownerNames ?? row.ownerName ?? "—" }}</template>
      </el-table-column>
      <el-table-column
        label="产品类型"
        prop="productNames"
        min-width="120"
        align="center"
        show-overflow-tooltip
        v-if="columns[5].visible"
      >
        <template #default="{ row }">{{ row.productNames ?? row.productName ?? row.productType ?? "—" }}</template>
      </el-table-column>
      <el-table-column
        label="资产包名称"
        prop="packageNames"
        min-width="140"
        align="center"
        show-overflow-tooltip
        v-if="columns[6].visible"
      >
        <template #default="{ row }">{{ row.packageNames ?? row.packageName ?? "—" }}</template>
      </el-table-column>
      <el-table-column
        label="操作人"
        prop="operatorName"
        min-width="90"
        align="center"
        show-overflow-tooltip
        v-if="columns[7].visible"
      />
      <el-table-column
        label="操作时间"
        prop="importTime"
        min-width="160"
        align="center"
        v-if="columns[8].visible"
      />
      <el-table-column label="执行状态" min-width="100" align="center" v-if="columns[9].visible">
        <template #default="{ row }">
          <span :class="execStatusClass(row)">{{ execStatusText(row) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="downSourceFile(row)">源文件下载</el-button>
          <el-button v-if="showFailDownload(row)" type="primary" link @click="downFailFile(row)">失败下载</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup>
import { selectAllPackageWithId } from "@/api/assets/asset/asset";
import { selectPushRecallImportLogList } from "@/api/assets/pushAndRecall.js";
import CaseSelectionHintTooltip from "@/components/CaseSelectionHintTooltip/index.vue";

const TAB_IMPORT_TYPE = "案件撤回";

const execStatusOptions = [
  { label: "执行中", value: "0" },
  { label: "执行成功", value: "1" },
  { label: "执行失败", value: "2" },
  { label: "部分成功", value: "3" },
];

const operationTypeOptions = [
  { label: "导入案件撤回", value: "36" },
  { label: "选中案件撤回", value: "37" },
];

const route = useRoute();
const { proxy } = getCurrentInstance();

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  importTime: [],
  importStart: undefined,
});

const operationTypeList = ref([]);
const assetManageIdList = ref([]);
const packageOptions = ref([]);
const total = ref(0);
const loading = ref(false);
const dataList = ref([]);

const columns = ref([
  { key: 0, label: "ID", visible: true },
  { key: 1, label: "导入批次/文件名称", visible: true },
  { key: 2, label: "操作类型", visible: true },
  { key: 3, label: "成功数量", visible: true },
  { key: 4, label: "转让方", visible: true },
  { key: 5, label: "产品类型", visible: true },
  { key: 6, label: "资产包名称", visible: true },
  { key: 7, label: "操作人", visible: true },
  { key: 8, label: "操作时间", visible: true },
  { key: 9, label: "执行状态", visible: true },
]);

function loadPackageOptions() {
  selectAllPackageWithId().then((res) => {
    packageOptions.value = (res.data || []).map((item) => ({
      label: item.info,
      value: String(item.code),
    }));
  });
}

function buildRequest() {
  const form = proxy.addFieldsRange({ ...queryParams.value }, ["importTime"]);

  if (operationTypeList.value?.length) {
    form.importType = operationTypeList.value.join(",");
  } else {
    form.importType = TAB_IMPORT_TYPE;
  }

  if (assetManageIdList.value?.length) {
    form.assetManageIds = assetManageIdList.value.join(",");
  }

  return form;
}

function getList() {
  loading.value = true;
  selectPushRecallImportLogList(buildRequest())
    .then((res) => {
      dataList.value = res.rows || [];
      total.value = res.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    importTime: [],
    importStart: undefined,
  };
  operationTypeList.value = [];
  assetManageIdList.value = [];
  getList();
}

function rowDisplayName(row) {
  return row.importBatchNum ?? row.originalFilename ?? "—";
}

function execStatusText(row) {
  const code = row.importStart != null && row.importStart !== "" ? String(row.importStart) : "";
  const hit = execStatusOptions.find((item) => item.value === code);
  if (hit) return hit.label;
  return row.importStartInfo ?? "—";
}

function execStatusClass(row) {
  const code = String(row.importStart ?? "");
  if (code === "0") return "text-primary";
  if (code === "1") return "text-success";
  if (code === "2") return "text-danger";
  if (code === "3") return "text-warning";
  return "";
}

function showFailDownload(row) {
  const code = String(row.importStart ?? "");
  return code === "2" || code === "3";
}

function downSourceFile(row) {
  if (row.sourceFileUrl) {
    window.open(row.sourceFileUrl);
    return;
  }
  proxy.$modal.msgWarning("源文件不存在，请联系管理员");
}

function downFailFile(row) {
  if (row.failFileUrl) {
    window.open(row.failFileUrl);
    return;
  }
  proxy.$modal.msgWarning("失败文件不存在，请联系管理员");
}

function initPage() {
  const batch = route.query.batch;
  queryParams.value.importBatchNum = batch || undefined;
  loadPackageOptions();
  getList();
}

onMounted(initPage);

/** 从 keep-alive 缓存再次进入时重新拉取列表 */
onActivated(initPage);

/** 同页 query 变化（如「立即前往」携带新 batch）时刷新 */
watch(
  () => route.query,
  (q, old) => {
    const type = route.query.type;
    if (type !== "revoke" && type !== "recall") return;
    if (q.batch === old?.batch && q.type === old?.type) return;
    initPage();
  },
  { deep: true }
);
</script>

<style scoped lang="scss">
:deep(.el-form--inline .form-actions) {
  flex: 0 0 100%;
  max-width: 100%;
  display: flex;
  justify-content: center;
}

:deep(.form-actions .el-form-item__content) {
  justify-content: center;
}

.toolbar-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;

  :deep(.top-right-btn) {
    margin-left: auto;
  }
}

.revoke-hint {
  display: inline-flex;
  align-items: center;
  color: #606266;
  font-size: 14px;
}

.text-primary {
  color: var(--el-color-primary);
}

.text-success {
  color: var(--el-color-success);
}

.text-warning {
  color: var(--el-color-warning);
}

.text-danger {
  color: var(--el-color-danger);
}
</style>
