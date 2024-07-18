<template>
  <div>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column prop="createTime" key="createTime" label="记录时间" />
      <el-table-column prop="" key="" label="调诉阶段" />
      <el-table-column prop="urgeState" key="urgeState" label="电调状态" />
      <el-table-column prop="content" key="content" label="沟通内容" />
      <el-table-column prop="remarks" key="remarks" label="承诺还款信息" />
      <el-table-column label="材料信息">
        <template #default>
          <div></div>
        </template>
      </el-table-column>
      <el-table-column prop="" key="" label="机构" />
      <el-table-column prop="odvName" key="odvName" label="记录人员" />
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>
<script setup>
import { getUrge } from "@/api/details/details.js";
const route = useRoute()
const props = defineProps({
  handlePreview: { type: Function, default: () => { } },
  handleDownload: { type: Function, default: () => { } },
});
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    urgeTpye: 0,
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
  getUrge(queryParams.value).then((res) => {
    dataList.vlaue = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
</script>
