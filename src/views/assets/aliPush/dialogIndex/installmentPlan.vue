<template>
  <el-drawer
    title="分期还款计划"
    v-model="open"
    size="1000px"
    append-to-body
    direction="rtl"
  >
    <el-table v-loading="loading" :data="dataList" max-height="500">
      <el-table-column label="还款期数" prop="hkPeriodsNumber" align="center" />
      <el-table-column label="应还日期" prop="yhDate" align="center" />
      <el-table-column label="应还金额" prop="syYhMoney" align="center">
        <template #default="{ row }">
          {{ numFor(row.syYhMoney) }}
        </template>
      </el-table-column>
      <el-table-column label="实还金额" prop="ychMoney" align="center">
        <template #default="{ row }">
          {{ numFor(row.ychMoney) }}
        </template>
      </el-table-column>
      <el-table-column label="还款日期" prop="alreadyHkDate" align="center" />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="open = false">关 闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { selectExternalPlanList } from "@/api/assets/casemanage.js";

const { proxy } = getCurrentInstance();
const open = ref(false);
const loading = ref(false);
const dataList = ref([]);
const total = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: undefined,
});

function opendialog(caseId) {
  open.value = true;
  loading.value = true;
  queryParams.value.caseId = caseId;
  queryParams.value.pageNum = 1;
  getList();
}

function getList() {
  loading.value = true;
  selectExternalPlanList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

function numFor(val) {
  return val ? proxy.numFilter(val || 0) : "";
}

defineExpose({ opendialog });
</script>
