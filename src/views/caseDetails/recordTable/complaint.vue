<template>
    <el-table v-loading="loading" :data="dataList">
        <el-table-column label="登记时间" prop="complaintDate" align="center" />
        <el-table-column label="登记人" prop="registrant" align="center" />
        <el-table-column label="投诉内容" prop="complaintContent" align="center" />
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize" @pagination="getList" />
</template>

<script setup>
import { numFilter } from "@/utils/common";
import { getComplaint } from "@/api/details/details.js";
const route = useRoute()
const props = defineProps({
    handlePreview: { type: Function, default: () => { } },
    handleDownload: { type: Function, default: () => { } },
});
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
    getComplaint(queryParams.value).then((res) => {
        dataList.vlaue = res.rows;
        total.value = res.total;
    }).finally(() => (loading.value = false));
}
</script>
