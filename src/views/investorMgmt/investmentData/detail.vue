<template>
  <div class="app-container">
    <div class="mb20">
      <el-button @click="toBack" class="mr20">返回</el-button>
    </div>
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
        label="资产包名称"
        prop="packageName"
        min-width="220"
        align="center"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="月份"
        prop="statMonth"
        width="150"
        align="center"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="本月回款金额（元）"
        prop="currentMonthRepayment"
        align="center"
        width="180"
        v-if="columns[2].visible"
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
        v-if="columns[3].visible"
      >
        <template #default="{ row }">
          {{ row.status == 0 ? "待发送" : "已发送" }}
        </template>
      </el-table-column>
      <el-table-column
        label="优先出资收益 (万元)"
        prop="priorityInvestmentIncome"
        align="center"
        width="180"
        v-if="columns[4].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.priorityInvestmentIncome) }}
        </template>
      </el-table-column>
      <el-table-column
        label="优先本金回收 (万元)"
        prop="cumulativePriorityPrincipalRecovery"
        align="center"
        width="180"
        v-if="columns[5].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.cumulativePriorityPrincipalRecovery) }}
        </template>
      </el-table-column>
      <el-table-column
        label="夹层出资收益 (万元)"
        prop="mezzanineInvestmentIncome"
        align="center"
        width="180"
        v-if="columns[6].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.mezzanineInvestmentIncome) }}
        </template>
      </el-table-column>
      <el-table-column
        label="夹层本金回收 (万元)"
        prop="cumulativeMezzaninePrincipalRecovery"
        align="center"
        width="180"
        v-if="columns[7].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.cumulativeMezzaninePrincipalRecovery) }}
        </template>
      </el-table-column>
      <el-table-column
        label="劣后本金回收 (万元)"
        prop="cumulativeSubordinatedPrincipalRecovery"
        align="center"
        width="180"
        v-if="columns[8].visible"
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
        v-if="columns[9].visible"
      />
      <el-table-column
        label="预计回款分配（元）"
        prop="estimatedAmount"
        width="180"
        align="center"
        v-if="columns[10].visible"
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
        v-if="columns[11].visible"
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
        v-if="columns[12].visible"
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

// 表格列配置用于控制展示顺序和显隐状态。
const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  { key: 1, label: "月份", visible: true },
  { key: 2, label: "本月回款金额（元）", visible: true },
  { key: 3, label: "状态", visible: true },
  { key: 4, label: "优先出资收益 (万元)", visible: true },
  { key: 5, label: "优先本金回收 (万元)", visible: true },
  { key: 6, label: "夹层出资收益 (万元)", visible: true },
  { key: 7, label: "夹层本金回收 (万元)", visible: true },
  { key: 8, label: "劣后本金回收 (万元)", visible: true },
  { key: 9, label: "分配资方（类别）", visible: true },
  { key: 10, label: "预计回款分配（元）", visible: true },
  { key: 11, label: "调账金额（元）", visible: true },
  { key: 12, label: "更新时间", visible: true },
]);

// 接口按“月度主数据 + details 分配明细”返回，表格需要拍平成一行一条资方分配明细。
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

// 月度主数据列需要跨 details 明细合并，分配资方和预计回款分配列保持逐行展示。
function tableSpanMethod({ row, columnIndex }) {
  const mergeColumnIndexes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13];

  if (!mergeColumnIndexes.includes(columnIndex)) {
    return [1, 1];
  }

  if (row.allocationIndex === 0) {
    return [row.allocationLength, 1];
  }

  return [0, 0];
}

// 金额可能被格式化为带逗号字符串，比较前统一转成数字。
function toAmountNumber(value) {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  const numberValue = Number(String(value).replace(/,/g, ""));
  return Number.isNaN(numberValue) ? 0 : numberValue;
}

// 发送前按原始 details 明细汇总预计回款分配金额。
function getEstimatedAmountTotal(row) {
  const details = Array.isArray(row?.details) && row.details.length
    ? row.details
    : [row];

  return details.reduce(
    (total, detail) => total + toAmountNumber(detail?.estimatedAmount),
    0,
  );
}

// 预计回款分配合计不能大于本月回款金额。
function validateSendAmount(row) {
  return getEstimatedAmountTotal(row) <= toAmountNumber(row?.currentMonthRepayment);
}

// 查询当前资产包的月度投资数据明细。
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

// 手动触发当前资产包的月度数据重新生成。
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

// 打开月度数据修改抽屉，抽屉内通过月度数据 id 查询回显。
function handleEdit(row) {
  editDrawerRef.value?.openDrawer(row.id);
}

// 发送前需要二次确认，并防止同一条数据重复点击发送。
function send(row) {
  if (!row?.id || sendingIds.value.includes(row.id)) {
    return;
  }

  if (!validateSendAmount(row)) {
    proxy?.$modal
      ?.confirm(
        "此月份的资产包的预计回款分配的金额合计，大于此月回款金额，暂不支持发送。",
        "系统提示",
        {
          confirmButtonText: "知道了",
          showCancelButton: false,
          type: "error",
        },
      )
      .catch(() => {});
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

// 打开当前资产包和月份对应的调账记录。
function openAmount(row) {
  amountDrawerRef.value?.openDrawer(row.assetManageId, row.statMonth);
}

// 打开当前月度数据对应的交易流水。
function openTransaction(row) {
  transactionDrawerRef.value?.openDrawer(row.id);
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

// 返回资产包投资数据主列表。
function toBack() {
  proxy.$tab.closeOpenPage({ path: "/investorMgmt/investmentData" });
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
