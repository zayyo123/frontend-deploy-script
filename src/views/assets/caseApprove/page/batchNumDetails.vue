<template>
    <div class="app-container">
        <div class="operation-area">
            <el-button type="text" icon="DArrowLeft" @click="toBack">返回</el-button>
            <el-button icon="Download" @click="handleDownload">导出</el-button>
        </div>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column align="center" width="100px" prop="caseId" label="案件ID" />
            <el-table-column align="center" width="120px" prop="residualPrincipal" label="剩余本金" />
            <el-table-column align="center" width="120px" prop="remainingDue" label="剩余债权金额" />
            <el-table-column align="center" width="90px" prop="overdueDays" label="逾期天数" />
            <el-table-column align="center" width="100px" prop="allocationWay" label="分案模式"
                :formatter="row => allocatWayEnum[row.allocationWay]" />
            <el-table-column align="center" width="180px" prop="entrustingBatchNum" label="委案批次号" />
            <el-table-column align="center" width="100px" prop="category" label="机构类别" />
            <el-table-column align="center" width="180px" prop="cname" label="机构名称" />
            <el-table-column align="center" width="90px" prop="clientName" label="借款人" />
            <el-table-column align="center" width="90px" prop="applicant" label="操作人" />
            <el-table-column align="center" width="160px" prop="applyDate" label="申请时间" />
            <el-table-column align="center" width="160px" prop="returnCaseDate" label="退案时间" />
            <el-table-column align="center" width="160px" prop="entrustingCaseDate" label="委案时间" />
            <el-table-column align="center" width="160px" prop="approveTime" label="处理时间" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>
<script setup>
import { getGntrustingDetail } from '@/api/assets/caseApprove/allocated';
import { allocatWayEnum } from '@/utils/enum';

const { proxy } = getCurrentInstance();
const route = useRoute()
const router = useRouter()
const total = ref(0)
const loading = ref(false)
const dataList = ref([])
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
    entrustingCaseBatchNum: route.query.entrustingBatchNum
})
getList()
function getList() {
    loading.value = true
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    getGntrustingDetail(reqForm).then(res => {
        dataList.value = res.rows
        total.value = res.total
    }).finally(() => loading.value = false)
}

// 导出
function handleDownload() {
    const reqForm = { entrustingCaseBatchNum: route.query.entrustingBatchNum }
    proxy.downloadforjson('/caseManage/approve/allocated/exportEntrustingBatchNumDetail', reqForm, `委案批次号详情列表_${+new Date()}.xlsx`)
}

// 返回
function toBack() {
    proxy.$tab.closeOpenPage({ path: route.query.path });
}
</script>
<style lang="scss" scoped>
.operation-area {
    display: flex;
    margin-bottom: 20px;
    justify-content: space-between;
}
</style>
