<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="100px"
    >
      <el-form-item label="资产包名称" prop="assetManageId">
        <el-select
          v-model="queryParams.assetManageId"
          placeholder="请选择资产包"
          clearable
          filterable
          style="width: 280px"
        >
          <el-option
            v-for="item in packageOpts"
            :key="item.assetManageId"
            :label="item.packageName"
            :value="item.assetManageId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="月份" prop="statMonth">
        <el-date-picker
          v-model="queryParams.statMonth"
          type="month"
          value-format="YYYY-MM"
          placeholder="请选择月份"
          style="width: 280px"
        />
      </el-form-item>
    </el-form>
    <div class="text-center mb8">
      <el-button
        type="primary"
        icon="Search"
        @click="handleQuery"
        :loading="loading"
        >搜索</el-button
      >
      <el-button icon="Refresh" @click="resetQuery" :loading="loading"
        >重置</el-button
      >
    </div>
    <div class="mb8">
      <el-button
        v-hasPermi="['finance:reconciliation:index:update']"
        type="primary"
        plain
        :loading="updateLoading"
        @click="handleUpdate"
        >更新</el-button
      >
    </div>

    <el-table v-loading="loading" :data="dataList" :max-height="tableMaxHeight">
      <el-table-column
        label="资产包名称"
        align="center"
        min-width="160"
        prop="packageName"
      />
      <el-table-column
        label="月份"
        align="center"
        min-width="120"
        prop="statMonth"
      />
      <el-table-column
        label="回款总额（元）"
        align="center"
        min-width="140"
        prop="repaymentAmount"
      >
        <template #default="{ row }">{{
          numFilter(row.repaymentAmount)
        }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" min-width="100">
        <template #default="{ row }">
          <el-button
            v-hasPermi="['finance:reconciliation:index:detail']"
            type="primary"
            link
            @click="handleDetail(row)"
            >详情</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="Reconciliation">
import {
  packageOptions,
  assetPackageRepaymentList,
  updateAssetPackageRepayment,
} from "@/api/finance/offsetEntry";
import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const loading = ref(false);
const updateLoading = ref(false);
const dataList = ref([]);
const total = ref(0);
const packageOpts = ref([]);
const tableMaxHeight = ref(600);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  assetManageId: undefined,
  statMonth: undefined,
});

function getList() {
  loading.value = true;
  assetPackageRepaymentList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => (loading.value = false));
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value.pageNum = 1;
  getList();
}

function handleUpdate() {
  updateLoading.value = true;
  updateAssetPackageRepayment({
    assetManageId: queryParams.value.assetManageId,
    statMonth: queryParams.value.statMonth,
  })
    .then(() => {
      proxy.$modal.msgSuccess("更新成功");
      getList();
    })
    .finally(() => (updateLoading.value = false));
}

const router = useRouter();

function handleDetail(row) {
  router.push({
    path: `/finance/reconciliation-details/details/${row.assetManageId}`,
    query: {
      statMonth: row.statMonth || queryParams.value.statMonth,
    },
  });
}

function calcTableHeight() {
  tableMaxHeight.value = window.innerHeight - 320;
}

packageOptions().then((res) => (packageOpts.value = res.data || []));

onMounted(() => {
  calcTableHeight();
  window.addEventListener("resize", calcTableHeight);
});
onBeforeUnmount(() => window.removeEventListener("resize", calcTableHeight));

getList();
</script>
