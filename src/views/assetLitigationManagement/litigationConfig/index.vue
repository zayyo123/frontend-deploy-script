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
      <el-form-item label="法人代表代姓名（原告）" prop="legalPerson">
        <el-input
          v-model="queryParams.legalPerson"
          placeholder="请输入法人代表姓名（原告）"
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
          <el-option
            v-for="item in anyouOptions"
            :key="`${item.code}-${item.info}`"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center query-actions">
      <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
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

    <el-table ref="tableRef" v-loading="loading" :data="tableList">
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
        label="法人代表姓名"
        align="center"
        prop="legalPerson"
        :formatter="formatLegalRepName"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="贷款类型/项目名称/案由"
        align="center"
        prop="itemName"
        :formatter="formatProjectCase"
        class-name="multi-line-column"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[3].visible"
        label="债权转让时间/基准日/协议编号"
        align="center"
        prop="debtTransferDate"
        :formatter="formatDebtTransfer"
        class-name="multi-line-column"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[4].visible"
        label="登报信息/官网发布信息"
        align="center"
        prop="publicationTime"
        :formatter="formatPublishInfo"
        class-name="multi-line-column"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="收款账号/开户行"
        align="center"
        prop="receivingAccount"
        :formatter="formatReceiptInfo"
        class-name="multi-line-column"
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
      @saved="handleDrawerSaved"
    />
    <ViewLitigationConfigDrawer v-model="viewDrawerOpen" :detail-data="currentRow" />
  </div>
</template>

<script setup name="LitigationConfig">
import { nextTick } from "vue";
import AddLitigationConfigDrawer from "./drawer/AddLitigationConfigDrawer.vue";
import ViewLitigationConfigDrawer from "./drawer/ViewLitigationConfigDrawer.vue";
import { ElMessageBox } from "element-plus";
import {
  selectLawsuitConfigList,
  removeLawsuitConfig,
  selectLawsuitConfigDetail,
  selectLawsuitConfigOptionByType,
} from "@/api/assets/casemanage/lawsuitConfig";
import { getPackName } from "@/api/assets/asset/asset";

const { proxy } = getCurrentInstance();

const queryRef = ref(null);
const tableRef = ref(null);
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
  { key: 1, label: "法人代表姓名（原告）", visible: true },
  { key: 2, label: "贷款类型/项目名称/案由", visible: true },
  { key: 3, label: "债权转让时间/基准日/协议编号", visible: true },
  { key: 4, label: "登报信息/官网发布信息", visible: true },
  { key: 5, label: "收款账号/开户行", visible: true },
  { key: 6, label: "添加人", visible: true },
  { key: 7, label: "添加时间", visible: true },
]);

const packageNameOptions = ref([]);
const anyouOptions = ref([]);

async function getList() {
  loading.value = true;
  try {
    const params = {
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
    };
    if (queryParams.packageName?.trim()) params.packageName = queryParams.packageName.trim();
    if (queryParams.legalPerson?.trim()) params.legalPerson = queryParams.legalPerson.trim();
    if (queryParams.itemName?.trim()) params.itemName = queryParams.itemName.trim();
    if (queryParams.anyou?.trim()) params.anyou = queryParams.anyou.trim();

    const res = await selectLawsuitConfigList(params);

    const rows = Array.isArray(res?.rows)
      ? res.rows
      : Array.isArray(res?.data?.rows)
      ? res.data.rows
      : [];

    // ✅ 修复一：展开运算符创建新数组引用，确保 Vue 响应式系统感知变化并重新渲染表格
    tableList.value = [...rows];
    total.value = Number(res?.total ?? res?.data?.total ?? 0) || 0;

    // ✅ 修复二：doLayout 放入 nextTick 后的 setTimeout，等待 DOM 真正渲染完再执行布局计算
    await nextTick();
    setTimeout(() => {
      tableRef.value?.doLayout?.();
    }, 0);

  } catch (e) {
    console.error("[LitigationConfig] getList error:", e);
    tableList.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
}

function normalizeOptionRows(res) {
  const rows = Array.isArray(res?.data) ? res.data : [];
  return rows
    .map((item) => ({
      code: item?.code ?? "",
      info: item?.info ?? "",
    }))
    .filter((item) => item.code !== "" || item.info !== "");
}

async function getAnyouOptions() {
  try {
    const res = await selectLawsuitConfigOptionByType(3);
    anyouOptions.value = normalizeOptionRows(res);
  } catch (e) {
    anyouOptions.value = [];
  }
}

async function getPackageNameOptions() {
  try {
    const res = await getPackName();
    const data = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    packageNameOptions.value = [...new Set(data.filter((item) => !!item))];
  } catch (e) {
    packageNameOptions.value = [];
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

async function handleEdit(row) {
  drawerMode.value = "edit";
  const id = row?.id;
  if (id === undefined || id === null) {
    currentRow.value = { ...(row || {}) };
    addDrawerOpen.value = true;
    return;
  }

  loading.value = true;
  try {
    const res = await selectLawsuitConfigDetail(id);
    const detail = res?.data ?? res;
    currentRow.value = detail || {};
    addDrawerOpen.value = true;
  } finally {
    loading.value = false;
  }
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
    // 用户取消，忽略
  }
}

function formatJoin(parts) {
  return (
    parts
      .filter((item) => item !== null && item !== undefined && String(item).trim() !== "")
      .join("\n") || "-"
  );
}

function formatProjectCase(row) {
  return formatJoin([row?.loanType, row?.itemName, row?.anyou]);
}

function formatDebtTransfer(row) {
  return formatJoin([
    `债转时间: ${showText(row?.debtTransferDate)}`,
    `债转基准日: ${showText(row?.debtTransferBaseDate)}`,
    `债转协议编号: ${showText(row?.debtTransferNo)}`,
  ]);
}

function formatPublishInfo(row) {
  return formatJoin([
    `登报日期: ${showText(row?.publicationTime)}`,
    `登报地: ${showText(row?.publicationLocation)}`,
    `官网发布日期: ${showText(row?.officialWebsiteTime)}`,
    `官网发布期数: ${showText(row?.officialWebsiteLimit)}`,
  ]);
}

function formatReceiptInfo(row) {
  return formatJoin([
    `收款账户: ${showText(row?.receivingAccount)}`,
    `开户行: ${showText(row?.accountOpeningBank)}`,
  ]);
}

// 法人代表姓名展示：优先公司名称，其次自然人/法代名称
function formatLegalRepName(row) {
  const companyName = row?.companyName;
  if (companyName !== undefined && companyName !== null && String(companyName).trim() !== "") {
    return String(companyName);
  }
  return showText(row?.legalPerson);
}

function showText(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "-";
  }
  return String(value);
}

function handleDrawerSaved() {
  getList();
}

getPackageNameOptions();
getAnyouOptions();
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

:deep(.multi-line-column .cell) {
  white-space: pre-line;
  line-height: 20px;
}
</style>
