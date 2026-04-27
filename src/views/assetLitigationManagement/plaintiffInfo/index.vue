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
      <el-form-item label="自然人/法人代表姓名" prop="legalPerson">
        <el-input
          v-model="queryParams.legalPerson"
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
        prop="legalPerson"
        min-width="140"
      />
      <el-table-column
        v-if="columns[1].visible"
        label="手机号"
        align="center"
        prop="legalPersonPhone"
        min-width="120"
      />
      <el-table-column
        v-if="columns[2].visible"
        label="法人代表身份证"
        align="center"
        prop="legalPersonIdCard"
        min-width="150"
      />
      <el-table-column
        v-if="columns[3].visible"
        label="省份"
        align="center"
        prop="addressProvince"
        min-width="100"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[4].visible"
        label="城市"
        align="center"
        prop="addressCity"
        min-width="100"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="区县"
        align="center"
        prop="addressArea"
        min-width="100"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[6].visible"
        label="详细地址"
        align="center"
        prop="regAddress"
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
        prop="companyNo"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[10].visible"
        label="公司性质"
        align="center"
        prop="companyType"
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
      :saving="drawerSaving"
      @saved="handleDrawerSaved"
    />
    <ViewPlaintiffInfoDrawer v-model="viewDrawerOpen" :detail-data="currentRow" />
  </div>
</template>

<script setup name="PlaintiffInfo">
import AddPlaintiffInfoDrawer from "./drawer/AddPlaintiffInfoDrawer.vue";
import ViewPlaintiffInfoDrawer from "./drawer/ViewPlaintiffInfoDrawer.vue";
import { ElMessageBox } from "element-plus";
import { addPlaintiff, editPlaintiff, selectPlaintiffList, removePlaintiff, selectPlaintiffDetail } from "@/api/assets/casemanage/plaintiff";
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
const drawerSaving = ref(false);

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  companyName: "",
  legalPerson: "",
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

function normalizeFileField(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const fileName = value.split("/").pop() || "文件";
    return [{ name: fileName, fileName, url: value, fileUrl: value, path: value }];
  }
  return [value];
}

function normalizePlaintiffDetail(detail = {}) {
  return {
    ...detail,
    companyNoFile: normalizeFileField(detail.companyNoFile),
    legalPersonIdCard1File: normalizeFileField(detail.legalPersonIdCard1File),
    legalPersonIdCard2File: normalizeFileField(detail.legalPersonIdCard2File),
    legalPersonIdCardZms: normalizeFileField(detail.legalPersonIdCardZms),
  };
}

async function getList() {
  loading.value = true;
  try {
    const params = {
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
    };
    if (queryParams.companyName.trim()) {
      params.companyName = queryParams.companyName.trim();
    }
    if (queryParams.legalPerson.trim()) {
      params.legalPerson = queryParams.legalPerson.trim();
    }
    const res = await selectPlaintiffList(params);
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
    companyName: "",
    legalPerson: "",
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
  if (id === undefined || id === null) return;
  const res = await selectPlaintiffDetail(id);
  const detailData = res?.data ?? res ?? {};
  currentRow.value = normalizePlaintiffDetail(detailData);
  viewDrawerOpen.value = true;
}

async function handleEdit(row) {
  const id = row?.id;
  if (id === undefined || id === null) return;
  drawerMode.value = "edit";
  const res = await selectPlaintiffDetail(id);
  const detailData = res?.data ?? res ?? {};
  currentRow.value = normalizePlaintiffDetail({ ...detailData, id });
  addDrawerOpen.value = true;
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      closeOnClickModal: false,
    });

    const id = row?.id;
    if (id === undefined || id === null) return;
    await removePlaintiff(id);
    proxy.$modal.msgSuccess("删除成功");
    if (tableList.value.length === 1 && queryParams.pageNum > 1) {
      queryParams.pageNum -= 1;
    }
    getList();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
  }
}

async function handleDrawerSaved(payload) {
  if (drawerSaving.value) return;
  const mode = payload?.mode;
  const formData = payload?.data || {};
  try {
    drawerSaving.value = true;
    if (mode === "add") {
      await addPlaintiff(formData);
      proxy.$modal.msgSuccess("新增成功");
    } else {
      const editId = formData?.id ?? currentRow.value?.id;
      await editPlaintiff({ ...formData, id: editId });
      proxy.$modal.msgSuccess("编辑成功");
    }
    addDrawerOpen.value = false;
    getList();
  } catch (error) {
    // 保存失败时保持抽屉开启，便于继续修改
  } finally {
    drawerSaving.value = false;
  }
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

