<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="催记时间" prop="createTime" key="createTime" align="center" :width="160" />
    <el-table-column label="联系人" prop="liaison" key="liaison" align="center" :width="100" />
    <el-table-column label="联系方式" prop="contactMode" key="contactMode" align="center" :width="110"  />
    <el-table-column label="跟进状态" prop="followUpState" key="followUpState" align="center" :width="100" />
    <el-table-column label="催收状态" prop="urgeState" key="urgeState" align="center" :width="100" />
    <el-table-column label="沟通内容" prop="content" key="content" align="center" />
    <el-table-column label="承诺还款信息/备注" key="remarks" prop="remarks" align="center" :width="160" />
    <el-table-column label="催收员" prop="odvName" key="odvName" align="center" :width="100" />
    <el-table-column label="联系渠道" prop="contactMedium" key="contactMedium" align="center" :width="100" />
  </el-table>
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
    @pagination="getList" />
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
    urgeTpye: 1,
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
