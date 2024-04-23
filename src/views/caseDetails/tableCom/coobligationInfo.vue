<template>
    <div>
        <div class="joint-count" v-if="count > 0">
            <span>共债欠款总额：{{ proxy.numFilter(jointData?.syYhArrearsTotal || 0) }}，</span>
            <span>欠款总本金：{{ proxy.numFilter(jointData?.syYhPrincipal || 0) }}，</span>
            <span>欠款总利息：{{ proxy.numFilter(jointData?.syYhInterest || 0) }}，</span>
            <span>欠款总罚息：{{ proxy.numFilter(jointData?.syDefaultInterest || 0) }}，</span>
            <span>欠款总费用：{{ proxy.numFilter(jointData?.syYhFees || 0) }}</span>
        </div>
        <div>
            <el-table v-loading="loading" :data="dataList" max-height="745">
                <el-table-column label="案件ID" prop="caseId" key="caseId" min-width="120px" align="center">
                    <template #default="{ row }">
                        <span v-if="route.params.caseId == row.caseId">{{ row.caseId }}(本案)</span>
                        <router-link v-else class="text-primary"
                            :to="`/assets/caseManage-details/caseDetails/${row.caseId}`">{{ row.caseId }}</router-link>
                    </template>
                </el-table-column>
                <el-table-column label="借据号" prop="contractNo" key="contractNo" align="center" />
                <el-table-column label="姓名" prop="clientName" key="clientName" align="center" :width="120" />
                <el-table-column label="催收员" prop="odvName" key="odvName" align="center" />
                <el-table-column label="产品类型" prop="productName" key="productName" align="center" />
                <el-table-column label="贷款金额（元）" prop="loanMoney" key="loanMoney" width="120px" align="center">
                    <template #default="{ row }">
                        {{ numFilter(row.loanMoney || 0) }}
                    </template>
                </el-table-column>
                <el-table-column label="逾期天数【账期】" prop="overdueDays" key="overdueDays" width="130px" align="center">
                    <template #default="scope">
                        {{
                            `${scope.row.overdueDays}【${scope.row.accountPeriod || "--"}】`
                        }}
                    </template>
                </el-table-column>
                <el-table-column label="债权机构" prop="loanInstitution" key="loanInstitution" align="center" />
                <el-table-column label="贷款期数 | 已还期数 | 待还期数" prop="loanPeriods" key="loanPeriods" align="center"
                    width="205px" :show-overflow-tooltip="true">
                    <template #default="scope">
                        {{
                            `${scope.row.loanPeriods || `--`} | ${scope.row.alreadyPeriods || `--`
                            } | ${scope.row.notPeriods || `--`}`
                        }}
                    </template>
                </el-table-column>
                <el-table-column label="案件地区" prop="caseRegion" key="caseRegion" align="center" />
                <el-table-column label="债权总额" prop="entrustMoney" key="entrustMoney" align="center">
                    <template #default="{ row }">
                        {{ numFilter(row.entrustMoney || 0) }}
                    </template>
                </el-table-column>
                <el-table-column label="贷款本金" prop="loanPrincipal" key="loanPrincipal" align="center">
                    <template #default="{ row }">
                        {{ numFilter(row.loanPrincipal || 0) }}
                    </template>
                </el-table-column>
                <el-table-column label="不良利息余额" prop="interestMoney" key="interestMoney" align="center">
                    <template #default="{ row }">
                        {{ numFilter(row.interestMoney || 0) }}
                    </template>
                </el-table-column>
                <el-table-column label="逾期开始时间" prop="overdueStart" key="overdueStart" align="center"
                    :show-overflow-tooltip="true" width="110px" />
            </el-table>
            <pagination v-show="total > 10" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
    </div>
</template>
<script setup>
import { selectQueryJointDebt, selectQueryAmountMoney } from "@/api/details/details";
const props = defineProps({ count: { type: [Number, String] } })
const route = useRoute()
const { proxy } = getCurrentInstance();
const loading = ref(false);
const dataList = ref([])
const total = ref(0)
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        caseId: route.params.caseId,
    }
})
//共债总数
const jointData = ref({
    syYhArrearsTotal: 0,
    syYhPrincipal: 0,
    syYhInterest: 0,
    syYhFees: 0,
    syDefaultInterest: 0,
});
const { queryParams } = toRefs(data)
//获取共债信息
getList()
function getList() {
    loading.value = true
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    selectQueryJointDebt(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finally(() => loading.value = false)
}
//获取欠款总额
getCount()
function getCount() {
    let req = { caseId: route.params.caseId };
    selectQueryAmountMoney(req).then((res) => {
        jointData.value = res.data;
    })
}

</script>
<style lang="scss" scoped>
.joint-count {
    padding: 20px 25px;
    color: #ff1e10;
    font-size: 15px;
}
</style>