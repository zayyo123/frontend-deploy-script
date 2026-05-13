<template>
  <div class="app-container">
    <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
      <el-form-item label="" prop="statMonth">
        <el-date-picker
          v-model="queryParams.statMonth"
          type="month"
          clearable
          placeholder="年月"
          format="YYYY-MM"
          value-format="YYYY-MM"
          style="width: 280px"
        />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">
        查询
      </el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="mb20 button-row">
      <div>
        <!-- <span class="red-text">最近更新时间:</span> -->
        <el-button
          type="primary"
          :loading="Updateloading"
          plain
          @click="handleUpdate({ assetManageId })"
        >
          更新数据
        </el-button>
      </div>
    </div>
    <el-table
      v-loading="loading"
      :data="dataList"
      row-key="rowKey"
      border
      :span-method="tableSpanMethod"
      ref="multipleTableRef"
      max-height="60vh"
    >
      <el-table-column
        label="月份"
        prop="statMonth"
        width="150"
        align="center"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="本月回款金额（元）"
        prop="currentMonthRepayment"
        align="center"
        width="180"
        v-if="columns[1].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.currentMonthRepayment) }}
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        prop="status"
        align="center"
        width="140"
        v-if="columns[2].visible"
      >
        <template #default="{ row }">
          {{ row.status == 0 ? "待发送" : "已发送" }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计优先本金回收（万）"
        prop="cumulativePriorityPrincipalRecovery"
        align="center"
        width="220"
        v-if="columns[3].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.cumulativePriorityPrincipalRecovery) }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计夹层本金回收（万）"
        prop="cumulativeMezzaninePrincipalRecovery"
        align="center"
        width="180"
        v-if="columns[4].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.cumulativeMezzaninePrincipalRecovery) }}
        </template>
      </el-table-column>

      <el-table-column
        label="累计劣后本金回收（万）"
        prop="cumulativeSubordinatedPrincipalRecovery"
        align="center"
        width="180"
        v-if="columns[5].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.cumulativeSubordinatedPrincipalRecovery) }}
        </template>
      </el-table-column>
      <el-table-column
        label="分配资方（类别）"
        prop="funderName"
        width="380"
        align="center"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="预计回款分配（元）"
        prop="estimatedAmount"
        width="180"
        align="center"
        v-if="columns[7].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.estimatedAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="调账金额（元）"
        prop="adjustAmount"
        align="center"
        width="180"
        v-if="columns[8].visible"
      >
        <template #default="{ row }">
          <span>{{ numFilter(row.adjustAmount) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="更新时间"
        prop="updateTime"
        align="center"
        min-width="160"
        v-if="columns[2].visible"
      />
      <el-table-column label="操作" prop="" align="center" width="240" fixed="right">
        <template #default="{ row }">
          <el-button
            type="text"
            :loading="sendingIds.includes(row.id)"
            @click="send(row)"
            v-if="row.status == 0"
          >
            发送
          </el-button>
          <el-button type="text" @click="handleEdit(row)" v-if="row.status == 0">修改</el-button>
          <el-button type="text" @click="openAmount(row)">调账记录</el-button>
          <el-button type="text" @click="openTransaction(row)">交易流水</el-button>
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
    <EditDrawer ref="editDrawerRef" @success="getList" />
    <AmountDrawer ref="amountDrawerRef" />
    <TransactionDrawer ref="transactionDrawerRef" />
  </div>
</template>

<script setup name="InvestmentCost">
import { computed, ref } from "vue";
import {
  investmentDataDetail,
  sendInvestmentData,
  investmentDataDetailUpdate,
} from "@/api/investorMgmt/investmentData.js";
import { formatParamsArray } from "@/utils/ruoyi";
import EditDrawer from "./dialog/edit.vue";
import AmountDrawer from "./dialog/amount.vue";
import TransactionDrawer from "./dialog/transaction.vue";

const { proxy } = getCurrentInstance();
const route = useRoute();
const loading = ref(false);
const Updateloading = ref(false);
const sendingIds = ref([]);
const editDrawerRef = ref();
const amountDrawerRef = ref();
const transactionDrawerRef = ref();
const assetManageId = route.query.assetManageId;

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  statMonth: "",
});

const sourceList = ref([]);
const total = ref(0);
const columns = ref([
  { key: 0, label: "月份", visible: true },
  { key: 1, label: "本月回款金额（元）", visible: true },
  { key: 2, label: "状态", visible: true },
  { key: 3, label: "累计优先本金回收（万）", visible: true },
  { key: 4, label: "累计夹层本金回收", visible: true },
  { key: 5, label: "累计劣后本金回收", visible: true },
  { key: 6, label: "分配资方（类别）", visible: true },
  { key: 7, label: "预计回款分配（元）", visible: true },
  { key: 8, label: "调账金额（元）", visible: true },
]);
//处理表格数据
const dataList = computed(() => {
  return sourceList.value.flatMap((item) => {
    const details = item.details?.length
      ? item.details
      : [{ funderName: "-", categoryName: "-", estimatedAmount: 0 }];

    return details.map((detail, index) => {
      return {
        ...item,
        funderName: `${detail.funderName ?? "-"}(${detail.categoryName ?? "-"})`,
        estimatedAmount: detail.estimatedAmount ?? 0,
        allocationIndex: index,
        allocationLength: details.length,
        rowKey: `${item.id ?? item.monthId ?? item.statMonth}-${index}`,
      };
    });
  });
});
//表格合并行逻辑
function tableSpanMethod({ row, columnIndex }) {
  const mergeColumnIndexes = [0, 1, 2, 3, 4, 5, 8, 9,10];

  if (!mergeColumnIndexes.includes(columnIndex)) {
    return [1, 1];
  }

  if (row.allocationIndex === 0) {
    return [row.allocationLength, 1];
  }

  return [0, 0];
}

function getList() {
  loading.value = true;
  const reqForm = formatParamsArray(queryParams.value, []);

  investmentDataDetail(assetManageId, reqForm)
    .then((res) => {
      sourceList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

function handleUpdate(row) {
  Updateloading.value = true;
  investmentDataDetailUpdate({ assetManageId: row.assetManageId })
    .then(() => {
      proxy.$modal?.msgSuccess?.("成功更新");
      Updateloading.value = false;
      getList();
    })
    .finally(() => {
      Updateloading.value = false;
    });
}

function handleEdit(row) {
  editDrawerRef.value?.openDrawer(row.id);
}

function send(row) {
  if (!row?.id || sendingIds.value.includes(row.id)) {
    return;
  }

  proxy?.$modal
    ?.confirm(
      "此操作将发送月份回款及回款分配到投资人APP端，确认发送后无法撤回，是否确认发送?",
      "系统提示",
      {
        confirmButtonText: "确认发送",
        cancelButtonText: "取消",
      },
    )
    .then(() => {
      sendingIds.value.push(row.id);
      return sendInvestmentData(row.id)
        .then(() => {
          proxy?.$modal?.msgSuccess?.("发送成功");
          getList();
        })
        .finally(() => {
          sendingIds.value = sendingIds.value.filter((id) => id !== row.id);
        });
    })
    .catch(() => {});
}

function openAmount(row) {
  amountDrawerRef.value?.openDrawer(row.assetManageId, row.statMonth);
}

function openTransaction(row) {
  transactionDrawerRef.value?.openDrawer(row.assetManageId, row.statMonth);
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    statMonth: "",
  };
  getList();
}
</script>
<style lang="scss" scoped>
.el-cascader {
  :deep(.el-cascader__tags) {
    left: -3px;
  }
}

.red-text {
  color: red;
  margin-right: 13px;
}

.button-row {
  display: flex;
  justify-content: flex-end;
}
</style>
