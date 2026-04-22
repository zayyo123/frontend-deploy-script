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
      <el-form-item label="原债权方全称" prop="originalCreditorName">
        <el-input
          v-model="queryParams.originalCreditorName"
          placeholder="请输入"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="原债权方简称" prop="originalCreditorAbbreviation">
        <el-input
          v-model="queryParams.originalCreditorAbbreviation"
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
        prop="itemName"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="原债权方全称"
        align="center"
        prop="originalCreditorName"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="原债权方简称"
        align="center"
        prop="originalCreditorAbbreviation"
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
import { removeProjectInfo, selectProjectInfoList } from "@/api/assets/casemanage/projectInfo";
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
  originalCreditorName: "",
  originalCreditorAbbreviation: "",
});

const columns = ref([
  { key: 0, label: "项目名称", visible: true },
  { key: 1, label: "原债权方全称", visible: true },
  { key: 2, label: "原债权方简称", visible: true },
  { key: 3, label: "添加人", visible: true },
  { key: 4, label: "添加时间", visible: true },
]);

async function getList() {
  loading.value = true;
  try {
    const res = await selectProjectInfoList({
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
      originalCreditorName: queryParams.originalCreditorName.trim(),
      originalCreditorAbbreviation: queryParams.originalCreditorAbbreviation.trim(),
    });
    const rows = Array.isArray(res?.rows)
      ? res.rows
      : Array.isArray(res?.data?.rows)
      ? res.data.rows
      : Array.isArray(res?.data?.list)
      ? res.data.list
      : [];
    tableList.value = rows;
    total.value = Number(res?.total ?? res?.data?.total ?? rows.length) || 0;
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
    originalCreditorName: "",
    originalCreditorAbbreviation: "",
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
    if (id === undefined || id === null) return;
    await removeProjectInfo(id);
    proxy.$modal.msgSuccess("删除成功");
    if (tableList.value.length === 1 && queryParams.pageNum > 1) {
      queryParams.pageNum -= 1;
    }
    getList();
  } catch (e) {
    // 用户取消
  }
}

function handleDrawerSaved() {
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
