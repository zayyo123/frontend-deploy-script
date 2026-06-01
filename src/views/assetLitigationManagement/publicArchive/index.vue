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
      <el-form-item label="档案名称" prop="archiveName">
        <el-input
          v-model="queryParams.archiveName"
          placeholder="请输入档案名称"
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
          v-hasPermi="['assetLitigationManagement:publicArchive:add']"
          type="primary"
          plain
          icon="Upload"
          @click="handleImportUpdate"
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
        label="档案名称"
        align="center"
        prop="archiveName"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="档案数量"
        align="center"
        prop="archiveNum"
        min-width="120"
      />
      <el-table-column
        v-if="columns[2].visible"
        label="在库数量"
        align="center"
        prop="stockNum"
        min-width="120"
      />
      <el-table-column
        v-if="columns[3].visible"
        label="线下出借数量"
        align="center"
        prop="offlineBorrowNum"
        min-width="120"
      />
      <el-table-column
        v-if="columns[4].visible"
        label="线上出借数量"
        align="center"
        prop="borrowNum"
        min-width="120"
      />
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleView(row)">查看</el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:publicArchive:edit']"
            link
            type="primary"
            @click="handleEdit(row)"
          >
            编辑
          </el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:publicArchive:remove']"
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

    <AddPublicArchiveDrawer
      v-model="addDrawerOpen"
      :mode="drawerMode"
      :edit-data="currentRow"
      @saved="handleDrawerSaved"
    />
    <ViewPublicArchiveDrawer v-model="viewDrawerOpen" :detail-data="currentRow" />
    <ImportUpdataDrawer ref="importUpdataDrawerRef" @get-list="getList" />
  </div>
</template>

<script setup name="PublicArchive">
import AddPublicArchiveDrawer from "./drawer/AddPublicArchiveDrawer.vue";
import ViewPublicArchiveDrawer from "./drawer/ViewPublicArchiveDrawer.vue";
import ImportUpdataDrawer from "./drawer/importUpdataDrawer.vue";
import { ElMessageBox } from "element-plus";
import { removeLawsuitArchive, selectLawsuitArchiveList } from "@/api/assets/casemanage/publicArchive";
const { proxy } = getCurrentInstance();

const queryRef = ref(null);
const loading = ref(false);
const showSearch = ref(false);
const total = ref(0);
const tableList = ref([]);
const addDrawerOpen = ref(false);
const viewDrawerOpen = ref(false);
const importUpdataDrawerRef = ref(null);
const drawerMode = ref("add");
const currentRow = ref({});

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  archiveName: "",
});

const columns = ref([
  { key: 0, label: "档案名称", visible: true },
  { key: 1, label: "档案数量", visible: true },
  { key: 2, label: "在库数量", visible: true },
  { key: 3, label: "线下出借数量", visible: true },
  { key: 4, label: "线上出借数量", visible: true },
]);

const originList = ref([]);

async function getList() {
  loading.value = true;
  try {
    const params = {
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
    };
    if (queryParams.archiveName?.trim()) {
      params.archiveName = queryParams.archiveName.trim();
    }
    const res = await selectLawsuitArchiveList(params);
    tableList.value = res?.rows || res?.data?.rows || [];
    total.value = Number(res?.total ?? res?.data?.total ?? 0) || 0;
    originList.value = tableList.value;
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
    archiveName: "",
  });
  getList();
}

function handleImportUpdate() {
  importUpdataDrawerRef.value?.open();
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
      await removeLawsuitArchive(id);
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
