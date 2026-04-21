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
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入"
          clearable
          maxlength="20"
          style="width: 300px"
          @input="handleCaseIdInput"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="债务人姓名" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入"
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
          v-hasPermi="['assetLitigationManagement:projectInfo:add']"
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
        >
          导入/更新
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
        label="案件ID"
        align="center"
        prop="caseId"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="债务人姓名"
        align="center"
        prop="clientName"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="唯一编号"
        align="center"
        prop="uniqueCode"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[3].visible"
        label="货架号"
        align="center"
        prop="shelfNo"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[4].visible"
        label="档案袋名称"
        align="center"
        prop="folderName"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="档案袋顺序"
        align="center"
        prop="folderOrder"
        min-width="140"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[6].visible"
        label="文件命名"
        align="center"
        prop="fileName"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[7].visible"
        label="是否交割"
        align="center"
        prop="isDelivered"
        min-width="120"
        show-overflow-tooltip
      />
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />

    <AddProjectInfoDrawer
      v-model="addDrawerOpen"
      :mode="drawerMode"
      :edit-data="currentRow"
      @saved="handleDrawerSaved"
    />

  </div>
</template>

<script setup name="ProjectInfo">
import AddProjectInfoDrawer from "./drawer/AddProjectInfoDrawer.vue";
import { ElMessageBox } from "element-plus";
import { archiveManageList } from "@/api/assets/dataManage";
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
  caseId: "",
  clientName: "",
});

const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "债务人姓名", visible: true },
  { key: 2, label: "唯一编号", visible: true },
  { key: 3, label: "货架号", visible: true },
  { key: 4, label: "档案袋名称", visible: true },
  { key: 5, label: "档案袋顺序", visible: true },
  { key: 6, label: "文件命名", visible: true },
  { key: 7, label: "是否交割", visible: true },
]);

function getList() {
  loading.value = true;
  const req = {
    caseId: queryParams.caseId ? Number(queryParams.caseId) || queryParams.caseId : undefined,
    clientName: queryParams.clientName || undefined,
    pageNum: queryParams.pageNum,
    pageSize: queryParams.pageSize,
  };
  archiveManageList(req)
    .then((res) => {
      tableList.value = Array.isArray(res?.rows) ? res.rows : [];
      total.value = Number(res?.total) || 0;
    })
    .catch(() => {
      tableList.value = [];
      total.value = 0;
    })
    .finally(() => {
      loading.value = false;
  });
}

function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

function handleCaseIdInput(value) {
  queryParams.caseId = String(value || "").replace(/\D/g, "");
}

function resetQuery() {
  proxy.resetForm("queryRef");
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    caseId: "",
    clientName: "",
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
    proxy.$modal.msgSuccess("删除成功");
    getList();
  } catch (e) {
    // 用户取消
  }
}

function normalizeFileList(fileList) {
  if (!fileList) return [];
  if (Array.isArray(fileList)) return fileList;
  return [fileList];
}

function convertFormToRow(formData, id) {
  const businessLicenseFiles = normalizeFileList(formData.businessLicenseFiles);
  const legalIdFrontFiles = normalizeFileList(formData.legalIdFrontFiles);
  const legalIdBackFiles = normalizeFileList(formData.legalIdBackFiles);
  const legalIdProofFiles = normalizeFileList(formData.legalIdProofFiles);

  return {
    ...formData,
    id,
    businessLicenseFiles,
    legalIdFrontFiles,
    legalIdBackFiles,
    legalIdProofFiles,
    phone: formData.legalPhone || "",
    idNumber: formData.legalIdNo || "",
    position: formData.legalPosition || "",
  };
}

function handleDrawerSaved(payload) {
  void payload;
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
