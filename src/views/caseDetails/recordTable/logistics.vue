<template>
    <div>
        <el-table :data="dataList" v-loading="loading">
            <el-table-column prop="createTime" key="createTime" label="导入时间" />
            <el-table-column prop="state" key="state" label="物流状态" :formatter="row => logisticsStatusEnum[row.state]" />
            <el-table-column prop="expressNumber" key="expressNumber" label="物流单号" />
            <el-table-column prop="companyCode" key="companyCode" label="物流公司" />
            <el-table-column prop="address" key="address" label="收件地址" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>
<script setup>
import { expressRecordList } from "@/api/details/details.js";
import { logisticsStatusEnum } from "@/utils/enum";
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
    expressRecordList(queryParams.value).then((res) => {
        dataList.vlaue = res.rows;
        total.value = res.total;
    }).finally(() => (loading.value = false));
}
</script>