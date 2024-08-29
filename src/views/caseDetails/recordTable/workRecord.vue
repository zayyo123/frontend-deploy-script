<template>
  <div>
    <el-table :data="dataList" :loading="loading">
      <el-table-column align="center" prop="channelSource" label="渠道来源" />
      <el-table-column align="center" prop="questionType" label="来电类型" />
      <el-table-column align="center" prop="callNumber" label="来电号码" />
      <el-table-column align="center" prop="createTime" label="来电时间" />
      <el-table-column align="center" prop="questionContent" label="问题内容">
        <template #default="{ row }">
          <Tooltip :content="row.questionContent" :length="20" />
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row }">
          <div>
            <el-button type="text" :loading="loading" @click="handleOpenDetails(row)"
              >详情</el-button
            >
          </div>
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
    <workDetails ref="workDetailsRef" />
  </div>
</template>
<script setup>
import { getWorkRecord } from "@/api/details/details.js";
import workDetails from "../dialog/workDetails";
const { proxy } = getCurrentInstance();
const route = useRoute();
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: route.params.caseId,
  },
});
const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const { queryParams } = toRefs(data);
getList();
function getList() {
  const reqForm = JSON.parse(JSON.stringify(queryParams.value));
  getWorkRecord(reqForm).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  });
}
// 打开详情
function handleOpenDetails(row) {
  proxy.$refs["workDetailsRef"].openDialog(row);
}
</script>
