<template>
  <el-drawer
    v-model="open"
    title="未归属列表"
    direction="rtl"
    size="51%"
    append-to-body
    @close="cancel"
  >
    <el-form
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      inline
      label-width="auto"
    >
      <el-form-item label="还款金额" prop="repaymentMoney">
        <el-input
          v-model="queryParams.repaymentMoney"
          placeholder="请输入"
          clearable
          @input="filterNumberInput"
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="还款时间" prop="repaymentTimeStr">
        <el-date-picker
          v-model="queryParams.repaymentTimeStr"
          value-format="YYYY-MM-DD"
          type="daterange"
          clearable
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          placeholder="请选择还款时间"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="转账人账号" prop="bankCardNumber">
        <el-input
          v-model="queryParams.bankCardNumber"
          placeholder="请输入"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="转账人姓名" prop="transferorName">
        <el-input
          v-model="queryParams.transferorName"
          placeholder="请输入"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="交易流水号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >搜索</el-button
      >
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <div class="mb8">
      <el-button
        type="primary"
        plain
        :loading="subloading"
        :disabled="!billId || billId == ''"
        @click="relation"
      >
        关 联</el-button
      >
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      />
    </div>
    <el-table v-loading="loading" :data="billList">
      <el-table-column
        label=""
        prop="id"
        key="id"
        align="center"
        width="60"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-radio :label="row.billId" v-model="billId">{{
            row.transferorMessage
          }}</el-radio>
        </template>
      </el-table-column>
      <el-table-column
        label="转账人姓名"
        prop="transferorName"
        key="transferorName"
        align="center"
        width="120"
        v-if="columns[0].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="还款金额"
        prop="repaymentMoney"
        key="repaymentMoney"
        align="center"
        width="120"
        v-if="columns[1].visible"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{ numFilter(row.repaymentMoney || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="还款时间"
        prop="repaymentTime"
        key="repaymentTime"
        align="center"
        width="120"
        v-if="columns[2].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="转账人账号"
        prop="bankCardNumber"
        key="bankCardNumber"
        align="center"
        width="120"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="交易流水号"
        prop="orderNo"
        key="orderNo"
        align="center"
        width="120"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="账单ID"
        prop="billId"
        key="billId"
        align="center"
        width="80"
        v-if="columns[5].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="备注"
        prop="remark"
        key="remark"
        align="center"
        width="120"
        v-if="columns[6].visible"
        show-overflow-tooltip
      />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-drawer>

  <AssociatedPrompt
    ref="associatedPromptRef"
    @closeAndRefresh="handleCloseAndRefresh"
  />
</template>

<script setup>
import AssociatedPrompt from "@/views/assets/caseApprove/dialog/associatedPrompt.vue";
import {
  getRepaymentOptions,
  relevanceNotBelong,
  getProce,
} from "@/api/assets/caseApprove/payment";
import { getbelongList } from "@/api/finance/belong";

import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const props = defineProps({
  data: {
    type: Object,
  },
  checkalterOpen: {
    type: Boolean,
  },
  settleState: {
    type: String,
  },
});

const repaymentType = ref("");

const emit = defineEmits(["update:checkalterOpen", "parentgetList"]);
const open = ref(false);

const showSearch = ref(false);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  belong: 0,
});
const rangeFields = ["repaymentTimeStr", "createTime"];
const total = ref(0);
const billList = ref([]);
const billId = ref(undefined); //表格单选
const subloading = ref(false);

//显隐列信息
const columns = ref([
  { key: 0, label: `转账人姓名`, visible: true },
  { key: 1, label: `还款金额`, visible: true },
  { key: 2, label: `还款时间`, visible: true },
  { key: 3, label: `转账人账号`, visible: true },
  { key: 4, label: `交易流水号`, visible: true },
  { key: 5, label: `账单ID`, visible: true },
  { key: 6, label: `备注`, visible: true },
]);

//获取列表
function getList() {
  loading.value = true;
  const reqForm = proxy.addFieldsRange(queryParams.value, rangeFields);
  getbelongList(reqForm)
    .then((res) => {
      billList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => (loading.value = false));
}

//打开抽屉
function openDrawer(type) {
  repaymentType.value = type;
  open.value = true;
  getList();
  // billType.value = props.settleState;
}

//过滤数字输入
function filterNumberInput(value) {
  if (!value) {
    queryParams.value.repaymentMoney = '';
    return;
  }
  // 清除非数字和小数点的字符
  let newVal = value.replace(/[^\d.]/g, '');
  // 确保不以小数点开头
  newVal = newVal.replace(/^\./g, '');
  // 确保只有一个小数点
  const parts = newVal.split('.');
  if (parts.length > 2) {
    newVal = parts[0] + '.' + parts.slice(1).join('');
  }
  queryParams.value.repaymentMoney = newVal;
}

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    belong: 0,
  };
  getList();
}

function cancel() {
  billList.value = [];
}

//关联
function relation() {
  let form = JSON.parse(JSON.stringify(props.data));
  form.billId = billId.value;
  let row = billList.value.find((item) => item.billId === billId.value);
  form.accountNumber = row.bankCardNumber;
  form.orderNo = row.orderNo;
  form.repaymentDate = row.repaymentTime;
  if (repaymentType.value !== "结清还款") {
    subloading.value = true;
    relevanceNotBelong(form)
      .then((res) => {
        proxy.$modal.msgSuccess("关联成功！");
        emit("update:checkalterOpen", false);
        emit("parentgetList");
        open.value = false;
      })
      .finally(() => (subloading.value = false));
  } else {
    proxy.$refs["associatedPromptRef"].openDialog(form);
  }
}

const handleCloseAndRefresh = () => {
  emit("update:checkalterOpen", false);
  emit("parentgetList");
  // open.value = false;
};

defineExpose({
  openDrawer,
});
</script>

<style scoped>
.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
</style>
