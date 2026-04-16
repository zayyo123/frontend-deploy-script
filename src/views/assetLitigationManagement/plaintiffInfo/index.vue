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
      <el-form-item label="公司名称" prop="companyName">
        <el-input
          v-model="queryParams.companyName"
          placeholder="请输入"
          clearable
          style="width: 300px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="自然人/法人代表姓名" prop="legalName">
        <el-input
          v-model="queryParams.legalName"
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
          v-hasPermi="['assetLitigationManagement:plaintiffInfo:add']"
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
        label="自然人/法人代表姓名"
        align="center"
        prop="legalName"
        min-width="140"
      />
      <el-table-column
        v-if="columns[1].visible"
        label="手机号"
        align="center"
        prop="phone"
        min-width="120"
      />
      <el-table-column
        v-if="columns[2].visible"
        label="法人代表身份证"
        align="center"
        prop="idNumber"
        min-width="150"
      />
      <el-table-column
        v-if="columns[3].visible"
        label="省份"
        align="center"
        prop="province"
        min-width="100"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[4].visible"
        label="城市"
        align="center"
        prop="city"
        min-width="100"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="区县"
        align="center"
        prop="district"
        min-width="100"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[6].visible"
        label="详细地址"
        align="center"
        prop="detailAddress"
        min-width="210"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[7].visible"
        label="法人代表职位"
        align="center"
        prop="legalPosition"
        min-width="140"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[8].visible"
        label="公司名称"
        align="center"
        prop="companyName"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[9].visible"
        label="营业执照"
        align="center"
        prop="businessLicenseNo"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[10].visible"
        label="公司性质"
        align="center"
        prop="companyNature"
        min-width="140"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[11].visible"
        label="添加人"
        align="center"
        prop="createBy"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[12].visible"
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
            v-hasPermi="['assetLitigationManagement:plaintiffInfo:edit']"
            link
            type="primary"
            @click="handleEdit(row)"
          >
            编辑
          </el-button>
          <el-button
            v-hasPermi="['assetLitigationManagement:plaintiffInfo:remove']"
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

    <AddPlaintiffInfoDrawer
      v-model="addDrawerOpen"
      :mode="drawerMode"
      :edit-data="currentRow"
      @saved="handleDrawerSaved"
    />
    <ViewPlaintiffInfoDrawer v-model="viewDrawerOpen" :detail-data="currentRow" />
  </div>
</template>

<script setup name="PlaintiffInfo">
import AddPlaintiffInfoDrawer from "./drawer/AddPlaintiffInfoDrawer.vue";
import ViewPlaintiffInfoDrawer from "./drawer/ViewPlaintiffInfoDrawer.vue";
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
  companyName: "",
  legalName: "",
});

const columns = ref([
  { key: 0, label: "自然人/法人代表姓名", visible: true },
  { key: 1, label: "手机号", visible: true },
  { key: 2, label: "法人代表身份证", visible: true },
  { key: 3, label: "省份", visible: true },
  { key: 4, label: "城市", visible: true },
  { key: 5, label: "区县", visible: true },
  { key: 6, label: "详细地址", visible: true },
  { key: 7, label: "法人代表职位", visible: true },
  { key: 8, label: "公司名称", visible: true },
  { key: 9, label: "营业执照", visible: true },
  { key: 10, label: "公司性质", visible: true },
  { key: 11, label: "添加人", visible: true },
  { key: 12, label: "添加时间", visible: true },
]);

const originList = ref([
  {
    id: 1,
    companyName: "东莞市一天科技有限公司",
    companyShortName: "一天科技",
    businessLicenseNo: "441900199101019310",
    businessLicenseFiles: [],
    companyNature: "有限责任公司",
      createBy: "管理员",
      createTime: "2026-04-16 10:00:00",
    legalPosition: "总经理",
    legalName: "张一天",
    legalPhone: "13313712371",
    legalIdNo: "441900199101019310",
    legalIdFrontFiles: [{ name: "身份证正面.pdf", url: "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf" }],
    legalIdBackFiles: [{ name: "身份证反面.pdf", url: "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf" }],
    legalIdProofFiles: [{ name: "身份证明书.pdf", url: "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf" }],
    province: "广东省",
    city: "东莞市",
    district: "南城区",
    detailAddress: "广东省东莞市南城街道众创金融街808室",
    phone: "13313712371",
    idNumber: "441900199101019310",
    position: "总经理",
  },
]);

function getList() {
  loading.value = true;
  const companyName = queryParams.companyName.trim();
  const legalName = queryParams.legalName.trim();

  const filtered = originList.value.filter((item) => {
    const matchCompany = !companyName || item.companyName.includes(companyName);
    const matchLegalName = !legalName || item.legalName.includes(legalName);
    return matchCompany && matchLegalName;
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
    companyName: "",
    legalName: "",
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
