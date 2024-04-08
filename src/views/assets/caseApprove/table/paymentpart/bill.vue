<template>
  <el-drawer v-model="open" title="未归属列表" direction="rtl" size="51%" append-to-body @close="cancel">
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
      <!-- <el-form-item label="还款渠道" prop="repaymentMode">
        <el-select
          v-model="queryParams.repaymentMode"
          @focus="getrepaymentModes"
          clearable
          placeholder="请选择"
          style="width: 240px"
        >
          <el-option
            v-for="item in repayOptions"
            :key="item.code"
            :label="item.info"
            :value="item.info"
          ></el-option>
        </el-select>
      </el-form-item> -->
      <!-- <el-form-item label="还款状态" prop="repaymentType">
        <el-select
          v-model="queryParams.repaymentType"
          clearable
          placeholder="请选择"
          style="width: 240px"
        >
          <el-option label="结清还款" value="结清还款"></el-option>
          <el-option label="部分还款" value="部分还款"></el-option>
        </el-select>
      </el-form-item> -->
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
      <!--      <el-form-item label="导入时间" prop="createTime">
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
      </el-form-item>-->
      <!-- <el-form-item label="转账附言" prop="transferorMessage">
        <el-input
          v-model="queryParams.transferorMessage"
          placeholder="请输入"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item> -->
      <!-- <el-form-item label="账单ID" prop="id">
        <el-input
          v-model="queryParams.id"
          placeholder="请输入"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item> -->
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
        width="60"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row }">
          <el-radio :label="row.id" v-model="billId">{{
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
          :show-overflow-tooltip="true"
      />
      <el-table-column
          label="还款金额"
          prop="repaymentMoney"
          key="repaymentMoney"
          align="center"
          width="120"
          v-if="columns[1].visible"
          :show-overflow-tooltip="true"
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
          :show-overflow-tooltip="true"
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
        prop="id"
        key="id"
        align="center"
        width="80"
        v-if="columns[5].visible"
        :show-overflow-tooltip="true"
      />
      <el-table-column
          label="备注"
          prop="remark"
          key="remark"
          align="center"
          width="120"
          v-if="columns[6].visible"
          :show-overflow-tooltip="true"
      />
      <!-- <el-table-column
        label="案件ID"
        prop="caseId"
        key="caseId"
        align="center"
        v-if="columns[2].visible"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="借据号"
        prop="contractNo"
        key="contractNo"
        align="center"
        v-if="columns[3].visible"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="机构名称"
        prop="outsourcingTeamName"
        key="outsourcingTeamName"
        align="center"
        v-if="columns[4].visible"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="姓名"
        prop="clientName"
        key="clientName"
        align="center"
        v-if="columns[5].visible"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="证件号码"
        prop="clientIdcard"
        key="clientIdcard"
        align="center"
        v-if="columns[6].visible"
        :show-overflow-tooltip="true"
      /> -->


<!--      <el-table-column
        label="归属时间"
        prop="belongTime"
        key="belongTime"
        align="center"
        width="120"
        v-if="columns[3].visible"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="财务登记时间"
        prop="registerTime"
        key="registerTime"
        align="center"
        width="120"
        v-if="columns[4].visible"
        :show-overflow-tooltip="true"
      />-->
      <!-- <el-table-column
        label="委案批次号"
        prop="entrustingCaseBatchNum"
        key="entrustingCaseBatchNum"
        align="center"
        v-if="columns[11].visible"
        :show-overflow-tooltip="true"
      /> -->
      <!-- <el-table-column
        label="还款渠道"
        prop="repaymentMode"
        key="repaymentMode"
        align="center"
        v-if="columns[6].visible"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="还款状态"
        prop="repaymentType"
        key="repaymentType"
        align="center"
        v-if="columns[7].visible"
      /> -->
      <!-- <el-table-column
        label="产品类型"
        prop="productName"
        key="productName"
        align="center"
        v-if="columns[14].visible"
        :show-overflow-tooltip="true"
      /> -->



<!--      <el-table-column
        label="账期"
        prop=""
        key=""
        align="center"
        wwidth="120"
        v-if="columns[8].visible"
      />-->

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
  // { key: 0, label: `转账附言`, visible: true },
  { key: 0, label: `转账人姓名`, visible: true },
  { key: 1, label: `还款金额`, visible: true },
  { key: 2, label: `还款时间`, visible: true },
  { key: 3, label: `转账人账号`, visible: true },
  { key: 4, label: `交易流水号`, visible: true },
  { key: 5, label: `账单ID`, visible: true },
  { key: 6, label: `备注`, visible: true },
  // { key: 2, label: `案件ID`, visible: false },
  // { key: 3, label: `借据号`, visible: false },
  // { key: 4, label: `机构名称`, visible: false },
  // { key: 5, label: `姓名`, visible: false },
  // { key: 6, label: `证件号码`, visible: false },
  // { key: 3, label: `归属时间`, visible: true },
  // { key: 4, label: `财务登记时间`, visible: true },
  // { key: 11, label: `委案批次号`, visible: false },
  // { key: 5, label: `还款渠道`, visible: true },
  // { key: 6, label: `还款状态`, visible: true },
  // { key: 14, label: `产品类型`, visible: false },
  // { key: 8, label: `账期`, visible: true },

]);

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

//气泡框展示
function showPopover(row) {
  let req = {
    id: row.id,
  };
  getProce(req)
    .then((res) => {
      gridData.value = res.data;
    })
    .catch(() => {
      loading.value = false;
    });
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
