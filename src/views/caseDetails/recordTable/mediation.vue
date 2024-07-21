<template>
  <div>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column prop="createTime" key="createTime" label="记录时间" />
      <el-table-column prop="mediateStage" key="mediateStage" label="调诉阶段" />
      <el-table-column prop="mediateContent" key="mediateContent" label="内容" />
      <el-table-column prop="createName" key="createName" label="机构" />
      <el-table-column prop="createBy" key="createBy" label="操作人员" />
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>
<script setup>
import { registerRecordList } from "@/api/details/details.js";
const route = useRoute()
const props = defineProps({
  handlePreview: { type: Function, default: () => { } },
  handleDownload: { type: Function, default: () => { } },
});
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    registerType: 2,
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
  const reqFrom = JSON.parse(JSON.stringify(queryParams.value))
  registerRecordList(reqFrom).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
</script>
