<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="冲账日期" prop="offsetTime">
        <el-date-picker
          v-model="queryParams.offsetTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="冲账类型" prop="offsetType">
        <el-select
          v-model="queryParams.offsetType"
          placeholder="请选择冲账类型"
          clearable
          style="width: 280px"
        >
          <el-option
            v-for="item in offsetTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="冲账编号" prop="offsetNo">
        <el-input
          v-model="queryParams.offsetNo"
          placeholder="请输入冲账编号"
          clearable
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="关联账单ID" prop="relatedBillId">
        <el-input
          v-model="queryParams.relatedBillId"
          placeholder="请输入关联账单ID"
          clearable
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入案件ID"
          clearable
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="债务人姓名" prop="debtorName">
        <el-input
          v-model="queryParams.debtorName"
          placeholder="请输入债务人姓名"
          clearable
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="操作人" prop="operatorName">
        <el-input
          v-model="queryParams.operatorName"
          placeholder="请输入操作人"
          clearable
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

    <el-table v-loading="loading" :data="dataList" :max-height="tableMaxHeight">
      <el-table-column
        label="冲账编号"
        align="center"
        min-width="160"
        prop="offsetNo"
      />
      <el-table-column
        label="冲账时间"
        align="center"
        min-width="160"
        prop="operationTime"
      />
      <el-table-column
        label="关联账单ID"
        align="center"
        min-width="120"
        prop="relatedBillId"
      />
      <el-table-column
        label="关联资产包名称"
        align="center"
        min-width="160"
        prop="packageName"
      />
      <el-table-column
        label="案件ID"
        align="center"
        min-width="120"
        prop="caseId"
      />
      <el-table-column
        label="债务人姓名"
        align="center"
        min-width="120"
        prop="debtorName"
      />
      <el-table-column
        label="冲账类型"
        align="center"
        min-width="120"
        prop="offsetType"
      >
        <template #default="{ row }">{{
          offsetTypeMap[row.offsetType]
        }}</template>
      </el-table-column>
      <el-table-column
        label="冲账前金额"
        align="center"
        min-width="120"
        prop="beforeAmount"
      >
        <template #default="{ row }">{{
          numFilter(row.beforeAmount)
        }}</template>
      </el-table-column>
      <el-table-column
        label="冲账金额"
        align="center"
        min-width="120"
        prop="offsetAmount"
      >
        <template #default="{ row }">{{
          numFilter(row.offsetAmount)
        }}</template>
      </el-table-column>
      <el-table-column
        label="冲账后金额"
        align="center"
        min-width="120"
        prop="afterAmount"
      >
        <template #default="{ row }">
          {{ numFilter(row.afterAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="冲账原因"
        align="center"
        min-width="120"
        prop="reason"
      >
        <template #default="{ row }">
          <Tooltip :content="row.reason" :length="10" />
        </template>
      </el-table-column>
      <el-table-column
        label="操作人"
        align="center"
        min-width="120"
        prop="operatorName"
      />
      <el-table-column
        label="操作时间"
        align="center"
        min-width="160"
        prop="operationTime"
      />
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

<script setup name="OffsetEntry">
import { offsetEntryList } from "@/api/finance/offsetEntry";
import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const tableMaxHeight = ref(600);

const offsetTypeOptions = [
  { label: "退款", value: 1 },
  { label: "调帐", value: 2 },
  { label: "诉讼费用", value: 3 },
  { label: "其他", value: 4 },
];
const offsetTypeMap = { 1: "退款", 2: "调帐", 3: "诉讼费用", 4: "其他" };

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  offsetTime: undefined,
  offsetType: undefined,
  offsetNo: undefined,
  relatedBillId: undefined,
  caseId: undefined,
  debtorName: undefined,
  operatorName: undefined,
});

function getList() {
  const params = { ...queryParams.value };
  if (params.offsetTime?.length === 2) {
    params.offsetTimeStart = params.offsetTime[0] + ' 00:00:00';
    params.offsetTimeEnd = params.offsetTime[1] + ' 23:59:59';
  }
  delete params.offsetTime;
  loading.value = true;
  offsetEntryList(params)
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

function calcTableHeight() {
  tableMaxHeight.value = window.innerHeight - 280;
}

onMounted(() => {
  calcTableHeight();
  window.addEventListener("resize", calcTableHeight);
});
onBeforeUnmount(() => window.removeEventListener("resize", calcTableHeight));

getList();
</script>
