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
      <el-form-item label="原债权方全称" prop="creditorFullName">
        <el-input
          v-model="queryParams.creditorFullName"
          placeholder="请输入"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="原债权方简称" prop="creditorShortName">
        <el-input
          v-model="queryParams.creditorShortName"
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
        label="项目名称"
        align="center"
        prop="projectName"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="原债权方全称"
        align="center"
        prop="creditorFullName"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="原债权方简称"
        align="center"
        prop="creditorShortName"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[3].visible"
        label="添加人"
        align="center"
        prop="createBy"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[4].visible"
        label="添加时间"
        align="center"
        prop="createTime"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleView(row)">查看</el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:projectInfo:edit']"
            link
            type="primary"
            @click="handleEdit(row)"
          >
            编辑
          </el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:projectInfo:remove']"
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

    <AddProjectInfoDrawer
      v-model="addDrawerOpen"
      :mode="drawerMode"
      :edit-data="currentRow"
      @saved="handleDrawerSaved"
    />
    <ViewProjectInfoDrawer v-model="viewDrawerOpen" :detail-data="currentRow" />
  </div>
</template>

<script setup name="ProjectInfo">
import AddProjectInfoDrawer from "./drawer/AddProjectInfoDrawer.vue";
import ViewProjectInfoDrawer from "./drawer/ViewProjectInfoDrawer.vue";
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
  projectName: "",
  creditorFullName: "",
  creditorShortName: "",
});

const columns = ref([
  { key: 0, label: "项目名称", visible: true },
  { key: 1, label: "原债权方全称", visible: true },
  { key: 2, label: "原债权方简称", visible: true },
  { key: 3, label: "添加人", visible: true },
  { key: 4, label: "添加时间", visible: true },
]);

const originList = ref([
  {
    id: 1,
    projectName: "东莞市一天科技有限公司不良资产包项目",
    creditorFullName: "东莞市一天科技有限公司",
    creditorShortName: "一天科技",
    createBy: "管理员",
    createTime: "2026-04-16 10:00:00",
  },
]);

function getList() {
  loading.value = true;
  const projectName = queryParams.projectName.trim();
  const creditorFullName = queryParams.creditorFullName.trim();
  const creditorShortName = queryParams.creditorShortName.trim();

  const filtered = originList.value.filter((item) => {
    const matchProjectName = !projectName || String(item.projectName || "").includes(projectName);
    const matchFullName = !creditorFullName || String(item.creditorFullName || "").includes(creditorFullName);
    const matchShortName = !creditorShortName || String(item.creditorShortName || "").includes(creditorShortName);
    return matchProjectName && matchFullName && matchShortName;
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
    projectName: "",
    creditorFullName: "",
    creditorShortName: "",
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
