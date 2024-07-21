<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="坐席组" align="center" key="groupCname" prop="groupCname" />
    <el-table-column label="坐席姓名" align="center" key="odvName" prop="odvName" />
    <el-table-column label="是否接通" align="center" key="answer" prop="answer">
      <template #default="{ row }">
        <span>{{ row.answer === "n" ? "否" : "是" }}</span>
      </template>
    </el-table-column>
    <el-table-column label="呼叫开始时间" align="center" key="callTime" prop="callTime" :width="180" />
    <el-table-column label="通话开始时间" align="center" key="answerStart" prop="answerStart" :width="180" />
    <el-table-column label="通话结束时间" align="center" key="answerEnd" prop="answerEnd" :width="180" />
    <el-table-column label="通话时长（s）" align="center" key="agentDuration" prop="agentDuration" :width="180" />
    <el-table-column label="呼叫类型" align="center" key="callroter" prop="callroter" :formatter="callroterChange" />
  </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
</template>

<script setup>
import { getCallLog } from "@/api/details/details.js";
const { proxy } = getCurrentInstance();
const route = useRoute()
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: route.params.caseId,
  },
});

const loading = ref(false);
const dataList = ref([])
const total = ref(0)
const { queryParams } = toRefs(data);
getList()
function getList() {
  loading.value = true;
  getCallLog(queryParams.value).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}

//呼叫类型转换
function callroterChange(row) {
  if (row.callroter) {
    return ["呼入", "呼出", "", "磋商", "内呼"][row.callroter];
  } else {
    return "--";
  }
}
</script>

<style scoped></style>
