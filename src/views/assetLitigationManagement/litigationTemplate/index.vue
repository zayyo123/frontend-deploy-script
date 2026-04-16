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
      <el-form-item label="资产包名称" prop="assetPackageName">
        <el-input
          v-model="queryParams.assetPackageName"
          placeholder="请输入资产包名称"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资产批次号" prop="assetBatchNo">
        <el-input
          v-model="queryParams.assetBatchNo"
          placeholder="请输入资产批次号"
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
        prop="assetPackageName"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="资产批次号"
        align="center"
        prop="assetBatchNo"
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
        prop="enabled"
        min-width="120"
      >
        <template #default="{ row }">
          <el-icon v-if="row.enabled" color="#67C23A" size="18"><SuccessFilled /></el-icon>
          <el-icon v-else color="#F56C6C" size="18"><CircleCloseFilled /></el-icon>
        </template>
      </el-table-column>
      <el-table-column
        v-if="columns[4].visible"
        label="生成时间"
        align="center"
        prop="generatedTime"
        min-width="160"
        show-overflow-tooltip
      />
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
const { proxy } = getCurrentInstance();

const queryRef = ref(null);
const loading = ref(false);
const showSearch = ref(false);
const total = ref(0);
const tableList = ref([]);
const editDrawerOpen = ref(false);
const viewDrawerOpen = ref(false);
const currentRow = ref({});

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  assetPackageName: "",
  assetBatchNo: "",
  templateName: "",
});

const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  { key: 1, label: "资产批次号", visible: true },
  { key: 2, label: "模板名称", visible: true },
  { key: 3, label: "启停切换", visible: true },
  { key: 4, label: "生成时间", visible: true },
]);

const originList = ref([
  {
    id: 1,
    assetPackageName: "招商资产包-1",
    assetBatchNo: "LORET202603300001",
    templateName: "起诉状",
    enabled: true,
    generatedTime: "2026-01-25 13:40:50",
  },
]);

function getList() {
  loading.value = true;
  const assetPackageName = queryParams.assetPackageName.trim();
  const assetBatchNo = queryParams.assetBatchNo.trim();
  const templateName = queryParams.templateName.trim();

  const filtered = originList.value.filter((item) => {
    const matchPackage = !assetPackageName || String(item.assetPackageName || "").includes(assetPackageName);
    const matchBatchNo = !assetBatchNo || String(item.assetBatchNo || "").includes(assetBatchNo);
    const matchTemplate = !templateName || String(item.templateName || "").includes(templateName);
    return matchPackage && matchBatchNo && matchTemplate;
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
    assetBatchNo: "",
    templateName: "",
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
  proxy.$modal.msgSuccess(`下载模板：${row.templateName}`);
}

function handleFetchData(row) {
  currentRow.value = { ...row, templateContent: row.templateContent || "" };
  editDrawerOpen.value = true;
}

function doPush(row) {
  proxy.$modal.msgSuccess(`推送：${row.templateName}`);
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
    doPush(row);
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
