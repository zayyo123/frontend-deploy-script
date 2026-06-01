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
      <el-form-item label="模板名称" prop="templateName">
        <el-input
          v-model="queryParams.templateName"
          placeholder="请输入模板名称"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageName">
        <el-select
          v-model="queryParams.packageName"
          placeholder="请选择资产包名称"
          clearable
          style="width: 300px"
          filterable
          @change="handleQuery"
        >
          <el-option
            v-for="option in packageNameOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="资产批次号" prop="batchNum">
        <el-select
          v-model="queryParams.batchNum"
          placeholder="请选择资产批次号"
          clearable
          style="width: 300px"
          filterable
          @change="handleQuery"
        >
          <el-option
            v-for="option in batchNumOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center query-actions">
      <el-button type="primary" icon="Search" @click="handleQuery">
        搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <el-row :gutter="10" class="mb8 operation-revealing-area">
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
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="资产批次号"
        align="center"
        prop="batchNum"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="模板名称"
        align="center"
        prop="templateName"
        min-width="150"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[3].visible"
        label="同步给机构"
        align="center"
        prop="synchronous"
        min-width="120"
      >
        <template #default="{ row }">
          <el-icon v-if="row.synchronous === true" color="#67C23A" size="18"><SuccessFilled /></el-icon>
          <el-icon v-else color="#F56C6C" size="18"><CircleCloseFilled /></el-icon>
        </template>
      </el-table-column>
      <el-table-column
        v-if="columns[4].visible"
        label="生成时间"
        align="center"
        prop="createTime"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="推送调诉通结果"
        align="center"
        prop="synchronous"
        min-width="120"
      >
        <template #default="{ row }">
          <el-icon v-if="getIsSyncOk(row)" color="#67C23A" size="18"><SuccessFilled /></el-icon>
          <el-icon v-else color="#F56C6C" size="18"><CircleCloseFilled /></el-icon>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="220" fixed="right">
        <template #default="{ row }">
          <el-button
            v-hasPermi="['assetLitigationManagement:litigationTemplate:download']"
            link
            type="primary"
            @click="handleDownloadTemplate(row)"
          >
            下载模板
          </el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:litigationTemplate:fetchData']"
            link
            type="primary"
            @click="handleFetchData(row)"
          >
            修改模版
          </el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:litigationTemplate:push']"
            link
            type="danger"
            @click="handlePush(row)"
          >
            推送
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

    <EditLitigationTemplateDrawer v-model="editDrawerOpen" :edit-data="currentRow" @saved="handleDrawerSaved" />
  </div>
</template>

<script setup name="LitigationTemplate">
import EditLitigationTemplateDrawer from "./drawer/EditLitigationTemplateDrawer.vue";
import { ElMessageBox } from "element-plus";
import { getPackName } from "@/api/assets/asset/asset";
import { selectLawsuitConfigOption } from "@/api/assets/casemanage/lawsuitConfig";
import {
  selectLawsuitTemplateList,
  pushLawsuitTemplate,
} from "@/api/assets/casemanage/lawsuitTemplate";
const { proxy } = getCurrentInstance();

const queryRef = ref(null);
const loading = ref(false);
const showSearch = ref(false);
const total = ref(0);
const tableList = ref([]);
const editDrawerOpen = ref(false);
const viewDrawerOpen = ref(false);
const currentRow = ref({});
const batchNumOptions = ref([]);
const packageNameOptions = ref([]);

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  templateName: "",
  packageName: "",
  batchNum: "",
});

const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  { key: 1, label: "资产批次号", visible: true },
  { key: 2, label: "模板名称", visible: true },
  { key: 3, label: "同步给机构", visible: true },
  { key: 4, label: "生成时间", visible: true },
  { key: 5, label: "推送调诉通结果", visible: true },
]);

const originList = ref([]);

async function getList() {
  loading.value = true;
  try {
    const params = {
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
    };
    if (queryParams.templateName?.trim()) {
      params.templateName = queryParams.templateName.trim();
    }
    if (queryParams.packageName?.trim()) {
      params.packageName = queryParams.packageName.trim();
    }
    if (queryParams.batchNum?.trim()) {
      params.batchNum = queryParams.batchNum.trim();
    }
    const res = await selectLawsuitTemplateList(params);
    tableList.value = res?.rows || [];
    total.value = Number(res?.total) || 0;
    originList.value = tableList.value;
  } finally {
    loading.value = false;
  }
}

function normalizeOptions(source, key) {
  if (!Array.isArray(source)) return [];
  return source
    .map((item) => {
      if (typeof item === "string" || typeof item === "number") {
        const value = String(item);
        return { label: value, value };
      }
      const value = item?.[key] ?? item?.value ?? item?.id;
      const label = item?.[key] ?? item?.label ?? item?.name ?? value;
      if (value === undefined || value === null) return null;
      return { label: String(label), value: String(value) };
    })
    .filter(Boolean);
}

function mapPackageOptions(rows = []) {
  return rows
    .map((item) => {
      if (typeof item === "string") {
        return { label: item, value: item };
      }
      return {
        label: item?.packageName ?? item?.info ?? item?.label ?? item?.name ?? item?.code ?? "",
        value: item?.packageName ?? item?.code ?? item?.value ?? item?.id ?? "",
      };
    })
    .filter((item) => item.label || item.value);
}

function getIsSyncOk(row) {
  // isSyncResult 为布尔值：false 也要正确展示红色
  return row?.isSyncResult ?? (row.isSyncResult ? true : false);
}

async function getBatchNumOptions() {
  try {
    const res = await selectLawsuitConfigOption();
    const rows = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.rows)
      ? res.rows
      : [];
    batchNumOptions.value = rows
      .map((item) => {
        const batchNo = item?.batchNo ?? item?.batchNum ?? item?.code ?? "";
        if (!batchNo) return null;
        const value = String(batchNo);
        return { label: value, value };
      })
      .filter(Boolean);
  } catch (e) {
    batchNumOptions.value = [];
  }
}

async function getPackageNameOptions() {
  try {
    const res = await getPackName();
    const list = res?.data || res || [];
    packageNameOptions.value = mapPackageOptions(Array.isArray(list) ? list : []);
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
    templateName: "",
    packageName: "",
    batchNum: "",
  });
  getList();
}

function handleAdd() {
  currentRow.value = {};
  editDrawerOpen.value = true;
}

function handleView(row) {
  proxy.$modal.msgSuccess(`查看：${row.templateName}`);
}

function handleEdit(row) {
  proxy.$modal.msgSuccess(`编辑：${row.templateName}`);
}

function handleDownloadTemplate(row) {
  const downloadUrl = row?.templatePath || row?.templateUrl || row?.currentTemplateUrl || "";
  if (!downloadUrl) {
    proxy.$modal.msgWarning("未获取到模板下载地址");
    return;
  }
  window.open(downloadUrl, "_blank");
}

function handleFetchData(row) {
  currentRow.value = {
    ...row,
    templateContent: row.templateContent || "",
    currentTemplateUrl: row.currentTemplateUrl || row.templatePath || row.templateUrl || "",
  };
  editDrawerOpen.value = true;
}

async function doPush(row) {
  const id = row?.id;
  if (id === undefined || id === null) {
    proxy.$modal.msgError("未获取到主键ID");
    return;
  }
  await pushLawsuitTemplate(id);
  proxy.$modal.msgSuccess("推送成功");
  getList();
}

async function handlePush(row) {
  try {
    await ElMessageBox.confirm(
      "即将向机构再次推送此模板，请问是否继续？",
      "推送确认人",
      {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: false,
        closeOnPressEscape: false,
        showClose: true,
      }
    );
    await doPush(row);
  } catch (e) {
    // 用户取消/关闭
  }
}

function handleDrawerSaved(payload) {
  const data = payload?.data || {};
  const editId = data?.id;
  if (editId === undefined || editId === null) return;
  const index = originList.value.findIndex((item) => item.id === editId);
  if (index < 0) return;
  originList.value[index] = { ...originList.value[index], ...data };
  getList();
}

getList();
getBatchNumOptions();
getPackageNameOptions();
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
