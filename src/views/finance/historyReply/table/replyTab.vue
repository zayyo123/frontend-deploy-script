<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column
      label="案件ID"
      align="center"
      key="caseId"
      prop="caseId"
      show-overflow-tooltip
    />
    <el-table-column
      label="借据号"
      align="center"
      key="receiptNumber"
      prop="receiptNumber"
    />
    <el-table-column
      label="还款时间"
      align="center"
      key="repaymentTime"
      prop="repaymentTime"
      show-overflow-tooltip
    />
    <el-table-column
      label="实还金额"
      align="center"
      key="repaymentMoney"
      prop="repaymentMoney"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        {{ proxy.numFilter(row.repaymentMoney || 0) }}
      </template>
    </el-table-column>
    <el-table-column
      label="导入时间"
      align="center"
      key="createTime"
      prop="createTime"
      show-overflow-tooltip
    >
    </el-table-column>
  </el-table>
  <pagination
    v-show="total > 0"
    :total="total"
    v-model:page="queryParams.pageNum"
    v-model:limit="queryParams.pageSize"
    @pagination="getList"
  />
</template>

<script setup name="ReplyTab">
import { selectCollectionHistorical } from "@/api/finance/historyReply";
//全局属性
const { proxy } = getCurrentInstance();
//查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);

//获取列表
function getList() {
  loading.value = true;
  selectCollectionHistorical(queryParams.value)
    .then((res) => {
      loading.value = false;
      dataList.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList()
</script>

<style></style>
