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
      <el-form-item label="资产包名称" prop="packageName">
        <el-select
          v-model="queryParams.packageName"
          placeholder="请选择资产包名称"
          clearable
          style="width: 300px"
          filterable
        >
          <el-option v-for="item in packageNameOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="法代姓名（原告）" prop="legalPerson">
        <el-input
          v-model="queryParams.legalPerson"
          placeholder="请输入法代姓名（原告）"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="项目名称" prop="itemName">
        <el-input
          v-model="queryParams.itemName"
          placeholder="请输入项目名称"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="案由" prop="anyou">
        <el-select
          v-model="queryParams.anyou"
          placeholder="请选择案由"
          clearable
          style="width: 300px"
          filterable
        >
          <el-option v-for="item in anyouOptions" :key="item" :label="item" :value="item" />
        </el-select>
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
        prop="packageName"
        min-width="170"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="法代姓名（原告）"
        align="center"
        prop="legalPerson"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="贷款类型/项目名称/案由"
        align="center"
        prop="itemName"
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
        prop="publicationTime"
        :formatter="formatPublishInfo"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="收款账号/开户行"
        align="center"
        prop="receivingAccount"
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
import { selectLawsuitConfigList, removeLawsuitConfig, selectLawsuitConfigDetail } from "@/api/assets/casemanage/lawsuitConfig";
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
  packageName: "",
  legalPerson: "",
  itemName: "",
  anyou: "",
});

const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  { key: 1, label: "法代姓名（原告）", visible: true },
  { key: 2, label: "贷款类型/项目名称/案由", visible: true },
  { key: 3, label: "债权转让时间/基准日/协议编号", visible: true },
  { key: 4, label: "登报信息/官网发布信息", visible: true },
  { key: 5, label: "收款账号/开户行", visible: true },
  { key: 6, label: "添加人", visible: true },
  { key: 7, label: "添加时间", visible: true },
]);

// TODO: 后端补充“资产包/案由下拉”接口后，改为接口直取
const packageNameOptions = ref([]);
const anyouOptions = ref([]);

const assetBatchOptions = ref([
  { batchNo: "LERT202604090001", assetPackageName: "东莞一期资产包" },
  { batchNo: "LERT202604090002", assetPackageName: "华南二期资产包" },
  { batchNo: "LERT202604090003", assetPackageName: "深圳专项资产包" },
  { batchNo: "LERT202604090004", assetPackageName: "华东三期资产包" },
]);

const occupiedAssetBatches = computed(() => []);

async function getList() {
  loading.value = true;
  try {
    const params = {
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
    };
    if (queryParams.packageName.trim()) params.packageName = queryParams.packageName.trim();
    if (queryParams.legalPerson.trim()) params.legalPerson = queryParams.legalPerson.trim();
    if (queryParams.itemName.trim()) params.itemName = queryParams.itemName.trim();
    if (queryParams.anyou.trim()) params.anyou = queryParams.anyou.trim();

    const res = await selectLawsuitConfigList(params);
    const rows = res?.rows || [];
    tableList.value = rows;
    total.value = Number(res?.total ?? 0) || 0;

    // 临时：从列表数据汇总下拉（等后端下拉接口补齐后替换）
    packageNameOptions.value = [...new Set(rows.map((item) => item?.packageName).filter(Boolean))];
    anyouOptions.value = [...new Set(rows.map((item) => item?.anyou).filter(Boolean))];
  } finally {
    loading.value = false;
  }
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
    packageName: "",
    legalPerson: "",
    itemName: "",
    anyou: "",
  });
  getList();
}

function handleAdd() {
  drawerMode.value = "add";
  currentRow.value = {};
  addDrawerOpen.value = true;
}

async function handleView(row) {
  const id = row?.id;
  if (id === undefined || id === null) {
    currentRow.value = { ...(row || {}) };
    viewDrawerOpen.value = true;
    return;
  }

  loading.value = true;
  try {
    const res = await selectLawsuitConfigDetail(id);
    const detail = res?.data ?? res;
    currentRow.value = detail || {};
    viewDrawerOpen.value = true;
  } finally {
    loading.value = false;
  }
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
    if (id === undefined || id === null) return;
    await removeLawsuitConfig(id);
    proxy.$modal.msgSuccess("删除成功");
    getList();
  } catch (e) {
    // 用户取消
  }
}

function formatJoin(parts) {
  return parts.filter((item) => item !== null && item !== undefined && String(item).trim() !== "").join(" / ") || "-";
}

function formatProjectCase(_, __, row) {
  return formatJoin([row.loanType, row.itemName, row.anyou]);
}

function formatDebtTransfer(_, __, row) {
  return formatJoin([row.debtTransferDate, row.debtTransferBaseDate, row.debtTransferNo]);
}

function formatPublishInfo(_, __, row) {
  return formatJoin([row.publicationTime, row.publicationLocation, row.officialWebsiteTime, row.officialWebsiteLimit]);
}

function formatReceiptInfo(_, __, row) {
  return formatJoin([row.receivingAccount, row.accountOpeningBank]);
}

function handleDrawerSaved(payload) {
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
