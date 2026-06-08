<template>
  <el-drawer
    v-model="drawerVisible"
    title="交易流水"
    size="1200px"
    destroy-on-close
  >
    <div class="toolbar">
      <el-button
        type="warning"
        plain
        icon="Download"
        :loading="exportLoading"
        :disabled="!currentMonthId"
        @click="handleExport"
      >
        导出
      </el-button>
    </div>
    <el-table v-loading="loading" :data="sourceList" border max-height="60vh">
      <el-table-column label="账单ID" prop="id" min-width="160" align="center" />
      <el-table-column label="案件ID" prop="caseId" min-width="120" align="center" />
      <el-table-column
        label="资产包名称"
        prop="packageName"
        min-width="180"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        label="调账后资产包名称"
        min-width="180"
        align="center"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{ getFirstValue(row, adjustedPackageNameKeys) }}
        </template>
      </el-table-column>
      <el-table-column label="产品" prop="productName" min-width="120" align="center" />
      <el-table-column label="批次号" prop="batchNum" min-width="180" align="center" />
      <el-table-column
        label="委案批次号"
        prop="entrustingCaseBatchNum"
        min-width="220"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        label="归属团队"
        prop="outsourcingTeamName"
        min-width="160"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column label="债务人姓名" prop="debtorName" min-width="120" align="center" />
      <el-table-column label="身份证号" prop="idNumber" min-width="180" align="center" />
      <el-table-column
        label="合同编号/信用"
        prop="ycContractNo"
        min-width="180"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column label="借据号" prop="contractNo" min-width="180" align="center" />
      <el-table-column
        label="还款金额"
        prop="repaymentMoney"
        min-width="120"
        align="center"
        :formatter="(row) => numFilter(row.repaymentMoney)"
      />
      <el-table-column label="还款时间" prop="repaymentTime" min-width="160" align="center">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.repaymentTime) }}
        </template>
      </el-table-column>
      <el-table-column label="还款日所属账龄" prop="repayAgeing" min-width="140" align="center" />
      <el-table-column label="回款类型" prop="collectionType" min-width="120" align="center" />
      <el-table-column label="是否入账" prop="applyRepayment" min-width="120" align="center" />
      <el-table-column label="入账日期" prop="entryTime" min-width="120" align="center">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.entryTime) }}
        </template>
      </el-table-column>
      <el-table-column label="归属时间" prop="belongTime" min-width="120" align="center">
        <template #default="{ row }">
          <span>{{ row.belongTime ? formatDateWithSlash(row.belongTime) : " " }}</span>
        </template>
      </el-table-column>
      <el-table-column label="转账人姓名" prop="transferorName" min-width="120" align="center" />
      <el-table-column
        label="转账银行卡"
        prop="bankCardNumber"
        min-width="180"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column label="还款方式" prop="repaymentMode" min-width="120" align="center" />
      <el-table-column label="还款状态" prop="repaymentType" min-width="120" align="center" />
      <el-table-column label="案件省份" prop="caseIdentity" min-width="180" align="center" />
      <el-table-column label="是否申请减免" prop="applyReduction" min-width="120" align="center" />
      <el-table-column label="委案类型" prop="committeeType" min-width="120" align="center" />
      <el-table-column
        label="转账备注"
        prop="transferRemarks"
        min-width="120"
        align="center"
      />
      <el-table-column label="交易流水号" prop="orderNo" min-width="180" align="center" />
      <el-table-column
        label="AMC对账时间"
        prop="amcReconciliationTime"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ formatDateWithSlash(row.amcReconciliationTime) }}
        </template>
      </el-table-column>
      <el-table-column
        label="AMC结算时间"
        prop="amcSettlementTime"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ formatDateWithSlash(row.amcSettlementTime) }}
        </template>
      </el-table-column>
      <el-table-column label="锁定时间" prop="lockTime" min-width="160" align="center">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.lockTime) }}
        </template>
      </el-table-column>
      <el-table-column
        label="锁定说明"
        prop="lockRemark"
        min-width="160"
        align="center"
      />
      <el-table-column label="还款月份" prop="repaymentMonth" min-width="120" align="center" />
      <el-table-column
        label="委外结算月份"
        prop="outsourcingSettleMonth"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ formatDateWithSlash(row.outsourcingSettleMonth) }}
        </template>
      </el-table-column>
      <el-table-column label="导入人员" prop="createBy" min-width="120" align="center" />
      <el-table-column label="导入时间" prop="createTime" min-width="160" align="center">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column label="更新人员" prop="updateBy" min-width="120" align="center" />
      <el-table-column label="更新时间" prop="updateTime" min-width="160" align="center">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.updateTime) }}
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remark" min-width="120" align="center" show-overflow-tooltip />
      <el-table-column label="备注1" prop="remarkOne" min-width="120" align="center" show-overflow-tooltip />
      <el-table-column label="备注2" prop="remarkTwo" min-width="120" align="center" show-overflow-tooltip />
      <el-table-column label="备注3" prop="remarkThree" min-width="120" align="center" show-overflow-tooltip />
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

<script setup name="InvestmentDataTransactionDrawer">
import { ref } from "vue";
import { transactionFlowList } from "@/api/investorMgmt/investmentData.js";
import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();

function formatDateWithSlash(dateStr) {
  if (!dateStr) return "";
  let s = String(dateStr).trim();
  if (s.includes("T")) {
    s = s.split("T")[0];
  } else if (s.includes(" ")) {
    s = s.split(" ")[0];
  }
  return s.replace(/-/g, "/");
}

const drawerVisible = ref(false);
const loading = ref(false);
const exportLoading = ref(false);
const total = ref(0);
const sourceList = ref([]);
const currentMonthId = ref(undefined);
const adjustedPackageNameKeys = [
  "adjustedPackageName",
  "afterAdjustPackageName",
  "afterOffsetPackageName",
  "offsetAfterPackageName",
  "adjustmentPackageName",
];

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

function getFirstValue(row, keys) {
  const matchedKey = keys.find(
    (key) => row?.[key] !== null && row?.[key] !== undefined && row?.[key] !== "",
  );

  return matchedKey ? row[matchedKey] : "";
}

function getList() {
  if (!currentMonthId.value) {
    sourceList.value = [];
    total.value = 0;
    return;
  }
  loading.value = true;
  transactionFlowList(currentMonthId.value, queryParams.value)
    .then((res) => {
      const list = res?.rows ?? res?.data ?? [];
      sourceList.value = Array.isArray(list) ? list : [list];
      total.value = res?.total ?? 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleExport() {
  if (!currentMonthId.value) return;
  exportLoading.value = true;
  proxy
    ?.downloadforjson(
      `/zws-assets/assetPackageStructure/transaction/export/${currentMonthId.value}`,
      {},
      `交易流水_${Date.now()}.xlsx`,
    )
    .finally(() => {
      exportLoading.value = false;
    });
}

function openDrawer(monthId) {
  if (monthId == null || monthId === "") {
    proxy?.$modal?.msgWarning?.("月度数据ID无效");
    return;
  }
  currentMonthId.value = monthId;
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  drawerVisible.value = true;
  getList();
}

defineExpose({ openDrawer });
</script>

<style scoped lang="scss">
.toolbar {
  margin-bottom: 12px;
}
</style>
