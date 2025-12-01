<template>
  <el-drawer v-model="open" title="未归属列表" direction="rtl" size="85%" append-to-body @close="cancel">
    <el-form
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="102px"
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
      <el-form-item label="还款时间" prop="repaymentTime">
        <el-date-picker
          v-model="queryParams.repaymentTime"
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
      <el-form-item label="银行卡号" prop="bankCardNumber">
        <el-input
          v-model="queryParams.bankCardNumber"
          placeholder="请输入"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="订单号/流水号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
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
      <el-form-item label="导入时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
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
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <el-row class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          :loading="subloading"
          :disabled="!billId || billId == ''"
          @click="relation"
          >关 联</el-button
        >
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="billList">
      <el-table-column
        label=""
        prop="id"
        key="id"
        align="center"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-radio :label="row.id" v-model="billId">{{
            row.transferorMessage
          }}</el-radio>
        </template>
      </el-table-column>
      <el-table-column
        label="账单ID"
        prop="id"
        key="id"
        align="center"
        v-if="columns[0].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="还款金额"
        prop="repaymentMoney"
        key="repaymentMoney"
        align="center"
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
        v-if="columns[2].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="归属时间"
        prop="belongTime"
        key="belongTime"
        align="center"
        v-if="columns[3].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="财务登记时间"
        prop="registerTime"
        key="registerTime"
        align="center"
        v-if="columns[4].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="银行卡号"
        prop="bankCardNumber"
        key="bankCardNumber"
        align="center"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="订单号/流水号"
        prop="orderNo"
        key="orderNo"
        align="center"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="转账人姓名"
        prop="transferorName"
        key="transferorName"
        align="center"
        v-if="columns[7].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="账期"
        prop=""
        key=""
        align="center"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="备注"
        prop="remark"
        key="remark"
        align="center"
        v-if="columns[9].visible"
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
</template>

<script setup>
import {
  getRepaymentOptions,
  relevanceNotBelong,
  getProce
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
});
const emit = defineEmits(["update:checkalterOpen", "parentgetList"]);
const open = ref(false);

const showSearch = ref(false);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  id: undefined,
  repaymentMoney: undefined,
  repaymentTime: [],
  repaymentMode: undefined,
  repaymentType: undefined,
  bankCardNumber: undefined,
  orderNo: undefined,
  transferorName: undefined,
  createTime: [],
  transferorMessage: undefined,
  belong: 0,
});
const rangeFields = ["repaymentTime", "createTime"];
const total = ref(0);
const billList = ref([]);
const gridData = ref([]);
const billId = ref(undefined); //表格单选
const repayOptions = ref([]);
const subloading = ref(false);

//显隐列信息
const columns = ref([
  { key: 0, label: `账单ID`, visible: false },
  { key: 1, label: `还款金额`, visible: true },
  { key: 2, label: `还款时间`, visible: true },
  { key: 3, label: `归属时间`, visible: true },
  { key: 4, label: `财务登记时间`, visible: true },
  { key: 5, label: `银行卡号`, visible: true },
  { key: 6, label: `订单号/流水号`, visible: true },
  { key: 7, label: `转账人姓名`, visible: true },
  { key: 8, label: `账期`, visible: true },
  { key: 9, label: `备注`, visible: true },
]);

//获取列表
function getList() {
  loading.value = true;
  getbelongList(proxy.addFieldsRange(queryParams.value, rangeFields))
    .then((res) => {
      billList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

//打开抽屉
function openDrawer() {
  open.value = true;
  getList();
}

//获取还款渠道
function getrepaymentModes() {
  getRepaymentOptions().then((res) => {
    repayOptions.value = res.data;
  });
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
    id: undefined,
    repaymentMoney: undefined,
    repaymentTime: [],
    repaymentMode: undefined,
    repaymentType: undefined,
    bankCardNumber: undefined,
    orderNo: undefined,
    transferorName: undefined,
    createTime: [],
    transferorMessage: undefined,
    belong: 0,
  };
  getList();
}

function cancel(){
  billList.value = [];
}

//关联
function relation() {
  let form = JSON.parse(JSON.stringify(props.data));
  form.billId = billId.value;
  subloading.value = true;
  relevanceNotBelong(form)
    .then((res) => {
      proxy.$modal.msgSuccess("关联成功！");
      emit("update:checkalterOpen", false);
      emit("parentgetList");
      open.value = false;
    })
    .finally(() => {
      subloading.value = false;
    });
}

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
