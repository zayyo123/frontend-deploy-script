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
const drawerVisible = ref(false);
const loading = ref(false);
const currentRow = ref({});
const total = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const mockList = [
  {
    id: 1,
    offsetNo: "ADJ202503100001",
    relatedBillId: 2025020001,
    packageName: "华东资产包0001期",
    caseId: 293938,
    debtorName: "张三",
    offsetType: 1,
    offsetTypeName: "退款",
    beforeAmount: 2000,
    offsetAmount: -2000,
    afterAmount: 0,
    reason: "债务人申请退费，已审批",
    targetPackageName: "华南资产包0003期",
    operatorName: "王五",
    operationTime: "2025-03-10 14:25:00",
  },
  {
    id: 2,
    offsetNo: "ADJ202503120002",
    relatedBillId: 2025020002,
    packageName: "华东资产包0002期",
    caseId: 293956,
    debtorName: "李四",
    offsetType: 2,
    offsetTypeName: "调账",
    beforeAmount: 8500,
    offsetAmount: -1500,
    afterAmount: 7000,
    reason: "案件回款拆分调整",
    targetPackageName: "华中资产包0005期",
    operatorName: "赵六",
    operationTime: "2025-03-12 09:18:36",
  },
  {
    id: 3,
    offsetNo: "ADJ202503150003",
    relatedBillId: 2025020003,
    packageName: "华北资产包0006期",
    caseId: 294001,
    debtorName: "王五",
    offsetType: 3,
    offsetTypeName: "冲销",
    beforeAmount: 12600,
    offsetAmount: -2600,
    afterAmount: 10000,
    reason: "历史入账金额修正",
    targetPackageName: "华东资产包0008期",
    operatorName: "钱七",
    operationTime: "2025-03-15 16:42:10",
  },
];

const tableData = computed(() => {
  const start = (queryParams.value.pageNum - 1) * queryParams.value.pageSize;
  const end = start + queryParams.value.pageSize;
  return mockList.slice(start, end);
});

function formatAmount(value) {
  if (value === null || value === undefined || value === "") return "0";
  return Number(value).toLocaleString("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function getList() {
  loading.value = true;
  total.value = mockList.length;
  loading.value = false;
}

function openDrawer(payload) {
  currentRow.value = payload?.row ?? payload ?? {};
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  drawerVisible.value = true;
  getList();
}

defineExpose({ openDrawer });
</script>
