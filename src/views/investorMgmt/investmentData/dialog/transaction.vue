<template>
  <el-drawer
    v-model="drawerVisible"
    title="交易流水"  
    size="1200px"
    destroy-on-close
  >
    <el-table v-loading="loading" :data="sourceList" border max-height="60vh">
      <el-table-column label="账单ID" prop="billId" min-width="120" align="center" />
      <el-table-column label="案件ID" prop="caseId" min-width="120" align="center" />
      <el-table-column label="资产包名称" prop="packageName" min-width="180" align="center" />
      <el-table-column label="产品" prop="productName" min-width="120" align="center" />
      <el-table-column label="批次号" prop="batchNo" min-width="120" align="center" />
      <el-table-column label="委案批次号" prop="entrustBatchNo" min-width="140" align="center" />
      <el-table-column label="归属团队" prop="belongTeamName" min-width="120" align="center" />
      <el-table-column label="债务人姓名" prop="transferEntrustName" min-width="120" align="center" />
      <el-table-column label="身份证号" prop="idCardNo" min-width="180" align="center" />
      <el-table-column label="合同编号/信用" prop="contractNo" min-width="180" align="center" />
      <el-table-column label="借据号" prop="iouNo" min-width="140" align="center" />
      <el-table-column
        label="还款金额"
        prop="repaymentAmount"
        min-width="140"
        align="center"
      >
        <template #default="{ row }">
          {{ numFilter(row.repaymentAmount) }}
        </template>
      </el-table-column>
      <el-table-column label="还款时间" prop="collectionType" min-width="120" align="center" />   
      <el-table-column label="还款日所属账龄" prop="isAccounted" min-width="100" align="center" />
      <el-table-column label="回款类型" prop="accountDate" min-width="180" align="center" />
      <el-table-column label="是否入账" prop="belongTime" min-width="180" align="center" />
      <el-table-column label="入账日期" prop="transferInName" min-width="120" align="center" />
      <el-table-column label="归属时间" prop="bankCardNo" min-width="180" align="center" />
      <el-table-column label="转账人姓名" prop="repaymentMethod" min-width="120" align="center" />
      <el-table-column label="转账银行卡" prop="repaymentStatus" min-width="120" align="center" />
      <el-table-column label="还款方式" prop="caseIdentity" min-width="120" align="center" />
      <el-table-column label="还款状态" prop="isImpactRedPacket" min-width="120" align="center" />      
      <el-table-column label="案件省份" prop="entrustType" min-width="120" align="center" />
      <el-table-column label="是否申请减免" prop="transferRemark" min-width="180" align="center" />
      <el-table-column label="委案类型" prop="paymentSerialNo" min-width="140" align="center" />
      <el-table-column label="转账备注" prop="amcReconcileTime" min-width="180" align="center" />
      <el-table-column label="交易流水号" prop="amcSettleTime" min-width="180" align="center" />
      <el-table-column label="AMC对账时间" prop="lockTime" min-width="180" align="center" />
      <el-table-column label="AMC结算时间" prop="amcSettlementTime" min-width="180" align="center" />
      <el-table-column label="锁定时间" prop="repaymentMonth" min-width="120" align="center" />
      <el-table-column label="锁定说明" prop="outsourceSettleMonth" min-width="140" align="center" />     
      <el-table-column label="还款月份" prop="importBy" min-width="100" align="center" />
      <el-table-column label="委外结算月份" prop="importTime" min-width="180" align="center" />
      <el-table-column label="导入人员" prop="updateBy" min-width="100" align="center" />
      <el-table-column label="导入时间" prop="updateTime" min-width="180" align="center" />
      <el-table-column label="更新人员" prop="updateBy" min-width="100" align="center" />
      <el-table-column label="更新时间" prop="updateBy" min-width="100" align="center" />
      <el-table-column label="备注" prop="remark" min-width="180" align="center" />
      <el-table-column label="备注1" prop="remark1" min-width="180" align="center" />
      <el-table-column label="备注2" prop="remark2" min-width="180" align="center" />
      <el-table-column label="备注3" prop="remark3" min-width="180" align="center" />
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
import { offsetList } from "@/api/investorMgmt/investmentData.js";

const drawerVisible = ref(false);
const loading = ref(false);
const total = ref(0);
const sourceList = ref([]);
const currentAssetManageId = ref("");
const currentStatMonth = ref("");

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

function getRequestParams(assetManageId, statMonth) {
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.assetManageId = assetManageId;
  if (statMonth) {
    const [year, month] = statMonth.split("-").map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    req.offsetTime1 = `${statMonth}-01 00:00:00`;
    req.offsetTime2 = `${statMonth}-${String(lastDay).padStart(2, "0")} 23:59:59`;
  }
  return req;
}

function getList(assetManageId = currentAssetManageId.value, statMonth = currentStatMonth.value) {
  loading.value = true;
  const req = getRequestParams(assetManageId, statMonth);
  offsetList(req)
    .then((res) => {
      const list = res?.rows ?? res?.data ?? [];
      sourceList.value = Array.isArray(list) ? list : [list];
      total.value = res?.total ?? 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

function openDrawer(assetManageId, statMonth) {
  currentAssetManageId.value = assetManageId;
  currentStatMonth.value = statMonth;
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  drawerVisible.value = true;
  getList();
}

defineExpose({ openDrawer });
</script>
