<template>
  <div class="app-container">
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"
      label-width="100px"
    >
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入"
          clearable
          maxlength="20"
          style="width: 280px"
          @input="handleCaseIdInput"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="债务人姓名" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入"
          clearable
          style="width: 280px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="唯一编号" prop="uniqueCode">
        <el-input
          v-model="queryParams.uniqueCode"
          placeholder="请输入"
          clearable
          style="width: 280px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="货架号" prop="shelfNo">
        <el-input
          v-model="queryParams.shelfNo"
          placeholder="请输入"
          clearable
          style="width: 280px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="档案袋名称" prop="folderName">
        <el-input
          v-model="queryParams.folderName"
          placeholder="请输入"
          clearable
          style="width: 280px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="档案袋顺序" prop="folderOrder">
        <el-input
          v-model="queryParams.folderOrder"
          placeholder="请输入"
          clearable
          style="width: 280px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="借阅状态" prop="borrowStatus">
        <el-select
          v-model="queryParams.borrowStatus"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择"
          clearable
          style="width: 280px"
        >
          <el-option
            v-for="item in borrowStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="借阅机构名称" prop="borrowOrganization">
        <el-select
          v-model="queryParams.borrowOrganization"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 280px"
        >
          <el-option-group
            v-for="group in teamOption"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="item in group.children"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </el-option-group>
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
        label="档案类型"
        align="center"
        prop="fileType"
        min-width="140"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[7].visible"
        label="文件命名"
        align="center"
        prop="fileName"
        min-width="280"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[8].visible"
        label="是否交割"
        align="center"
        prop="isDelivered"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[9].visible"
        label="借阅状态"
        align="center"
        prop="borrowingStatus"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[10].visible"
        label="借阅机构名称"
        align="center"
        prop="teamName"
        min-width="160"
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
import { getTeamTree } from "@/api/team/team";

const { proxy } = getCurrentInstance();

const borrowStatusOptions = [
  { label: "未借出", value: "未借出" },
  { label: "已借出", value: "已借出" },
  { label: "已归还", value: "已归还" },
];

const teamOption = ref([]);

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
  uniqueCode: "",
  shelfNo: "",
  folderName: "",
  folderOrder: "",
  borrowStatus: [],
  borrowOrganization: [],
});

const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "债务人姓名", visible: true },
  { key: 2, label: "唯一编号", visible: true },
  { key: 3, label: "货架号", visible: true },
  { key: 4, label: "档案袋名称", visible: true },
  { key: 5, label: "档案袋顺序", visible: true },
  { key: 6, label: "档案类型", visible: true },
  { key: 7, label: "文件命名", visible: true },
  { key: 8, label: "是否交割", visible: true },
  { key: 9, label: "借阅状态", visible: true },
  { key: 10, label: "借阅机构名称", visible: true },
]);

function buildListQuery() {
  const req = {
    pageNum: queryParams.pageNum,
    pageSize: queryParams.pageSize,
  };
  if (queryParams.caseId) {
    req.caseId = Number(queryParams.caseId) || queryParams.caseId;
  }
  if (queryParams.clientName) req.clientName = queryParams.clientName;
  if (queryParams.uniqueCode) req.uniqueCode = queryParams.uniqueCode;
  if (queryParams.shelfNo) req.shelfNo = queryParams.shelfNo;
  if (queryParams.folderName) req.folderName = queryParams.folderName;
  if (queryParams.folderOrder) req.folderOrder = queryParams.folderOrder;
  if (queryParams.borrowStatus?.length) {
    req.borrowStatus = String(queryParams.borrowStatus);
  }
  if (queryParams.borrowOrganization?.length) {
    req.borrowOrganization = String(
      queryParams.borrowOrganization.map(
        (item) => String(item).split(":")[1] ?? item
      )
    );
  }
  return req;
}

function getList() {
  loading.value = true;
  archiveManageList(buildListQuery())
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
    uniqueCode: "",
    shelfNo: "",
    folderName: "",
    folderOrder: "",
    borrowStatus: [],
    borrowOrganization: [],
  });
  getList();
}

getTeamTree().then((res) => {
  teamOption.value = res.data || [];
});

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
