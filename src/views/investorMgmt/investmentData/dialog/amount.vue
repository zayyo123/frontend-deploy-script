<template>
  <el-drawer
    v-model="drawerVisible"
    title="调账记录"
    size="1200px"
    destroy-on-close
  >
    <el-table v-loading="loading" :data="tableData" border max-height="60vh">
      <el-table-column label="冲账编号" prop="offsetNo" min-width="180" align="center" />
      <el-table-column label="冲账时间" prop="operationTime" min-width="180" align="center" />
      <el-table-column label="关联账单ID" prop="relatedBillId" min-width="140" align="center" />
      <el-table-column
        label="关联资产包名称"
        prop="packageName"
        min-width="180"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column label="案件ID" prop="caseId" min-width="120" align="center" />
      <el-table-column label="债务人姓名" prop="debtorName" min-width="120" align="center" />
      <el-table-column
        label="冲账类型"
        prop="offsetTypeName"
        min-width="120"
        align="center"
      />
      <el-table-column label="冲账前金额" prop="beforeAmount" min-width="120" align="center">
        <template #default="{ row }">
          {{ formatAmount(row.beforeAmount) }}
        </template>
      </el-table-column>
      <el-table-column label="冲账金额" prop="offsetAmount" min-width="120" align="center">
        <template #default="{ row }">
          {{ formatAmount(row.offsetAmount) }}
        </template>
      </el-table-column>
      <el-table-column label="冲账后金额" prop="afterAmount" min-width="120" align="center">
        <template #default="{ row }">
          {{ formatAmount(row.afterAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="冲账原因"
        prop="reason"
        min-width="220"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        label="调账目标资产包名称"
        prop="targetPackageName"
        min-width="180"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column label="操作人" prop="operatorName" min-width="100" align="center" />
      <el-table-column label="操作时间" prop="operationTime" min-width="180" align="center" />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-drawer>
</template>

<script setup name="InvestmentDataAmountDrawer">
import { computed, ref } from "vue";
import { offsetList } from "@/api/investorMgmt/investmentData.js";
const drawerVisible = ref(false);
const loading = ref(false);
const total = ref(0);
const sourceList = ref([]);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const tableData = computed(() => {
  const start = (queryParams.value.pageNum - 1) * queryParams.value.pageSize;
  const end = start + queryParams.value.pageSize;
  return sourceList.value.slice(start, end);
});

function formatAmount(value) {
  if (value === null || value === undefined || value === "") return "0";
  return Number(value).toLocaleString("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function getList() {
  total.value = sourceList.value.length;
}

async function openDrawer(assetManageId) {
  loading.value = true;
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  drawerVisible.value = true;

  try {
    const res = await offsetList({assetManageId});
    const list = res?.rows ?? res?.data ?? [];
    sourceList.value = Array.isArray(list) ? list : [list];
    getList();
  } finally {
    loading.value = false;
  }
}

defineExpose({ openDrawer });
</script>
