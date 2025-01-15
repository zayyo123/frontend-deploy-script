<template>
  <div class="app-container">
    <el-table class="record" v-loading="loading" :data="assetsList">
      <el-table-column label="变更时间" width="200" prop="createTime" key="createTime" align="center" />
      <el-table-column label="变更人" prop="createBy" key="createBy" align="center" />
      <el-table-column label="变更后费率" prop="rateSettingPojos" key="rateSettingPojos" align="center">
        <template #default="{ row }">
          <div>
            <div v-for="(rate, index) in row.rateSettingPojos" :key="index">
              M {{ rate.accountStart }} ≤ 账期区间 &lt; M
              {{ rate.accountEnd }}；{{ rate.rate }}%
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="变更后回款目标" prop="paymentTarget" key="paymentTarget" align="center">
        <template #default="{ row }">
          <div>{{ formatAmountWithComma(row.paymentTarget) }}元</div>
        </template>
      </el-table-column>
      <el-table-column label="变更后回款周期" prop="createBy" key="createBy" align="center">
        <template #default="{ row }">
          <div>{{ `${row.cycleStart} / ${row.cycleEnd}` }}</div>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remarks" width="180" key="remarks" align="center">
        <template #default="{ row }">
          <Tooltip :content="row.remarks" :length="25" />
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup>
import { getRecordBatchNum } from "@/api/finance/rateSetting";
import { useRoute } from "vue-router";
import { formatAmountWithComma } from "@/utils/common";

const route = useRoute();
const { proxy } = getCurrentInstance();

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    batchNum: route.query.batchNum,
  },
});
const total = ref(0);

const { queryParams } = toRefs(data);

const loading = ref(false);
const assetsList = ref([]);

//获取操作记录列表
function getList() {
  loading.value = true;
  getRecordBatchNum(queryParams.value).then((res) => {
    total.value = res.total;
    assetsList.value = res.rows;
  })
    .finally(() => loading.value = false);
}
getList();

// 格式化日期
function FormatDate(time) {
  const date = new Date(time);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}/${month}/${day}`;
}
</script>

<style lang="scss" scoped>
.record {
  margin-top: 60px;
}
</style>