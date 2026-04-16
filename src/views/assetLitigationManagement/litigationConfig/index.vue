<template>
  <div class="app-container">
    <el-form
      ref="queryRef"
      :model="queryParams" 
      :inline="true"
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"  
      label-width="160px"    
    >
      <el-form-item label="资产包名称" prop="assetPackageName">
        <el-select
          v-model="queryParams.assetPackageName"
          placeholder="请选择资产包名称"
          clearable
          style="width: 300px"
        >
          <el-option v-for="item in assetPackageOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="委托方名称" prop="entrustName">
        <el-input
          v-model="queryParams.entrustName"
          placeholder="请输入委托方名称"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          placeholder="请输入项目名称"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="项目案由" prop="caseReason">
        <el-input
          v-model="queryParams.caseReason"
          placeholder="请输入项目案由"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
    </el-form>
    <div class="text-center query-actions">
      <el-button type="primary" icon="Search" @click="handleQuery">
        搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['assetLitigationManagement:litigationConfig:add']"
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
        >
          新增
        </el-button>
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      />
    </el-row>

    <el-table v-loading="loading" :data="tableList">
      <el-table-column
        v-if="columns[0].visible"
        label="资产包名称"
        align="center"
        prop="assetPackageName"
        min-width="170"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="委托方名称"
        align="center"
        prop="entrustName"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="贷款类型/项目名称/案由"
        align="center"
        prop="projectName"
        :formatter="formatProjectCase"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[3].visible"
        label="债权转让时间/基准日/协议编号"
        align="center"
        prop="debtTransferDate"
        :formatter="formatDebtTransfer"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[4].visible"
        label="登报信息/官网发布信息"
        align="center"
        prop="newspaperInfo"
        :formatter="formatPublishInfo"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="收款账号/开户行"
        align="center"
        prop="receiptAccount"
        :formatter="formatReceiptInfo"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[6].visible"
        label="添加人"
        align="center"
        prop="createBy"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[7].visible"
        label="添加时间"
        align="center"
        prop="createTime"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleView(row)">查看</el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:litigationConfig:edit']"
            link
            type="primary"
            @click="handleEdit(row)"
          >
            编辑
          </el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:litigationConfig:remove']"
            link
            type="danger"
            @click="handleDelete(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />

    <AddLitigationConfigDrawer
      v-model="addDrawerOpen"
      :mode="drawerMode"
      :edit-data="currentRow"
      :asset-batch-options="assetBatchOptions"
      :occupied-asset-batches="occupiedAssetBatches"
      @saved="handleDrawerSaved"
    />
    <ViewLitigationConfigDrawer v-model="viewDrawerOpen" :detail-data="currentRow" />
  </div>
</template>

<script setup name="LitigationConfig">
import AddLitigationConfigDrawer from "./drawer/AddLitigationConfigDrawer.vue";
import ViewLitigationConfigDrawer from "./drawer/ViewLitigationConfigDrawer.vue";
import { ElMessageBox } from "element-plus";
const { proxy } = getCurrentInstance();

const queryRef = ref(null);
const loading = ref(false);
const showSearch = ref(false);
const total = ref(0);
const tableList = ref([]);
const addDrawerOpen = ref(false);
const viewDrawerOpen = ref(false);
const drawerMode = ref("add");
const currentRow = ref({});

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  assetPackageName: "",
  entrustName: "",
  projectName: "",
  caseReason: "",
});

const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  { key: 1, label: "委托方名称", visible: true },
  { key: 2, label: "贷款类型/项目名称/案由", visible: true },
  { key: 3, label: "债权转让时间/基准日/协议编号", visible: true },
  { key: 4, label: "登报信息/官网发布信息", visible: true },
  { key: 5, label: "收款账号/开户行", visible: true },
  { key: 6, label: "添加人", visible: true },
  { key: 7, label: "添加时间", visible: true },
]);

const assetPackageOptions = ref([
  "东莞一期资产包",
  "华南二期资产包",
  "深圳专项资产包",
]);

const assetBatchOptions = ref([
  { batchNo: "LERT202604090001", assetPackageName: "东莞一期资产包" },
  { batchNo: "LERT202604090002", assetPackageName: "华南二期资产包" },
  { batchNo: "LERT202604090003", assetPackageName: "深圳专项资产包" },
  { batchNo: "LERT202604090004", assetPackageName: "华东三期资产包" },
]);

const originList = ref([
  {
    id: 1,
    assetBatch: "LERT202604090001",
    assetPackageName: "东莞一期资产包",
    entrustName: "东莞资产管理有限公司",
    projectName: "东莞市一天科技有限公司不良资产包项目",
    loanType: "经营贷",
    caseReason: "金融借款纠纷",
    debtTransferDate: "2025-06-10",
    baseDate: "2025-06-30",
    agreementNo: "DG-2025-001",
    newspaperInfo: "南方法制报A3版",
    officialNoticeInfo: "资产公司官网公告第12期",
    receiptAccount: "622202*********6789",
    bankName: "中国工商银行东莞分行",
    createBy: "管理员",
    createTime: "2026-04-16 10:00:00",
  },
  {
    id: 2,
    assetBatch: "LERT202604090002",
    assetPackageName: "华南二期资产包",
    entrustName: "华南资产运营有限公司",
    projectName: "华南二期批量诉讼项目",
    loanType: "信用卡",
    caseReason: "信用卡纠纷",
    debtTransferDate: "2025-08-15",
    baseDate: "2025-08-31",
    agreementNo: "HN-2025-018",
    newspaperInfo: "广州日报B2版",
    officialNoticeInfo: "华南资管官网公告第8期",
    receiptAccount: "621700*********2231",
    bankName: "中国建设银行广州分行",
    createBy: "测试用户",
    createTime: "2026-04-18 11:30:00",
  },
]);

const occupiedAssetBatches = computed(() =>
  originList.value
    .filter((item) => item.assetBatch)
    .map((item) => ({
      configId: item.id,
      batchNo: item.assetBatch,
    }))
);

function getList() {
  loading.value = true;
  const assetPackageName = queryParams.assetPackageName.trim();
  const entrustName = queryParams.entrustName.trim();
  const projectName = queryParams.projectName.trim();
  const caseReason = queryParams.caseReason.trim();

  const filtered = originList.value.filter((item) => {
    const matchPackage = !assetPackageName || String(item.assetPackageName || "").includes(assetPackageName);
    const matchEntrust = !entrustName || String(item.entrustName || "").includes(entrustName);
    const matchProject = !projectName || String(item.projectName || "").includes(projectName);
    const matchCaseReason = !caseReason || String(item.caseReason || "").includes(caseReason);
    return matchPackage && matchEntrust && matchProject && matchCaseReason;
  });

  total.value = filtered.length;
  const start = (queryParams.pageNum - 1) * queryParams.pageSize;
  const end = start + queryParams.pageSize;
  tableList.value = filtered.slice(start, end);
  loading.value = false;
}

function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    assetPackageName: "",
    entrustName: "",
    projectName: "",
    caseReason: "",
  });
  getList();
}

function handleAdd() {
  drawerMode.value = "add";
  currentRow.value = {};
  addDrawerOpen.value = true;
}

function handleView(row) {
  currentRow.value = { ...row };
  viewDrawerOpen.value = true;
}

function handleEdit(row) {
  drawerMode.value = "edit";
  currentRow.value = { ...row };
  addDrawerOpen.value = true;
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确认删除吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      closeOnClickModal: false,
    });

    const id = row?.id;
    if (id !== undefined && id !== null) {
      originList.value = originList.value.filter((item) => item.id !== id);
    }
    proxy.$modal.msgSuccess("删除成功");
    getList();
  } catch (e) {
    // 用户取消
  }
}

function convertFormToRow(formData, id) {
  return {
    id,
    assetBatch: formData.assetBatch || "",
    assetPackageName: formData.assetPackageName || "",
    entrustName: formData.entrustName || "",
    projectName: formData.projectName || "",
    loanType: formData.loanType || "",
    caseReason: formData.caseReason || "",
    debtTransferDate: formData.debtTransferDate || "",
    baseDate: formData.baseDate || "",
    agreementNo: formData.agreementNo || "",
    newspaperInfo: formData.newspaperInfo || "",
    officialNoticeInfo: formData.officialNoticeInfo || "",
    receiptAccount: formData.receiptAccount || "",
    bankName: formData.bankName || "",
    createBy: formData.createBy || "当前用户",
    createTime: formData.createTime || new Date().toLocaleString("zh-CN", { hour12: false }),
  };
}

function formatJoin(parts) {
  return parts.filter((item) => item !== null && item !== undefined && String(item).trim() !== "").join(" / ") || "-";
}

function formatProjectCase(_, __, row) {
  return formatJoin([row.loanType, row.projectName, row.caseReason]);
}

function formatDebtTransfer(_, __, row) {
  return formatJoin([row.debtTransferDate, row.baseDate, row.agreementNo]);
}

function formatPublishInfo(_, __, row) {
  return formatJoin([row.newspaperInfo, row.officialNoticeInfo]);
}

function formatReceiptInfo(_, __, row) {
  return formatJoin([row.receiptAccount, row.bankName]);
}

function handleDrawerSaved(payload) {
  const mode = payload?.mode;
  const formData = payload?.data || {};
  if (mode === "edit") {
    const editId = currentRow.value?.id;
    const index = originList.value.findIndex((item) => item.id === editId);
    if (index > -1) {
      originList.value[index] = convertFormToRow(formData, editId);
    }
  } else {
    const maxId = originList.value.reduce((acc, item) => Math.max(acc, Number(item.id) || 0), 0);
    originList.value.unshift(convertFormToRow(formData, maxId + 1));
  }
  getList();
}

getList();
</script>

<style scoped>
.form-content {
  overflow: hidden;
}

.query-actions {
  margin: 12px 0 8px;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
</style>
