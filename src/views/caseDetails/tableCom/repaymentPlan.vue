<template>
    <div>
        <el-row class="mt10 mb10">
            <el-date-picker v-model="queryParams.yhDate" value-format="YYYY-MM-DD" type="date" placeholder="请选择还款计划日期"
                style="width: auto" :disabled-date="disabledDate" />
            <el-button type="primary" class="ml10" @click="exportRepayPlan">导出 </el-button>
        </el-row>
        <el-table :data="dataList" :default-sort="{ prop: 'hkPeriodsNumber' }" @sort-change="getSortChange"
            max-height="440">
            <el-table-column label="还款期数" prop="hkPeriodsNumber" key="hkPeriodsNumber" :width="100" sortable="custom"
                align="center" />
            <el-table-column label="应还日期" prop="yhDate" key="yhDate" :width="120" align="center" />
            <el-table-column label="应还本金" prop="jhYhPrincipal" key="jhYhPrincipal" :width="120" align="center">
                <template #default="{ row }">
                    {{ numFor(row.jhYhPrincipal) }}
                </template>
            </el-table-column>
            <el-table-column label="应还利息" prop="jhYhInterest" key="jhYhInterest" :width="100" align="center">
                <template #default="{ row }">
                    {{ numFor(row.jhYhInterest) }}
                </template>
            </el-table-column>
            <el-table-column label="应还罚息" prop="syYhSurplusInterest" key="syYhSurplusInterest" :width="100"
                align="center">
                <template #default="{ row }">
                    {{ numFor(row.syYhSurplusInterest) }}
                </template>
            </el-table-column>
            <el-table-column label="剩余应还金额" prop="syYhMoney" key="syYhMoney" :width="120" align="center">
                <template #default="{ row }">
                    {{ numFor(row.syYhMoney) }}
                </template>
            </el-table-column>
            <el-table-column label="剩余应还本金" prop="syYhPrincipal" key="syYhPrincipal" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.syYhPrincipal) }}
                </template>
            </el-table-column>
            <el-table-column label="剩余应还利息" prop="syYhInterest" key="syYhInterest" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.syYhInterest)
                    }}
                </template>
            </el-table-column>
            <el-table-column label="已偿还咨询费" prop="ychAdvice" key="ychAdvice" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.ychAdvice) }}
                </template>
            </el-table-column>
            <el-table-column label="已偿还还担保费" prop="ychGuarantee" key="ychGuarantee" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.ychGuarantee) }}
                </template>
            </el-table-column>
            <el-table-column label="剩余应还咨询费" prop="syYhAdvice" key="syYhAdvice" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.syYhAdvice) }}
                </template>
            </el-table-column>
            <el-table-column label="剩余应还担保费" prop="syYhGuarantee" key="syYhGuarantee" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.syYhGuarantee) }}
                </template>
            </el-table-column>
            <el-table-column label="计划应还咨询费" prop="jhYhAdvice" key="jhYhAdvice" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.jhYhAdvice) }}
                </template>
            </el-table-column>
            <el-table-column label="计划应还担保费" prop="jhYhGuarantee" key="jhYhGuarantee" :width="130" align="center">
                <template #default="{ row }">
                    {{ numFor(row.jhYhGuarantee) }}
                </template>
            </el-table-column>
            <el-table-column label="剩余应还罚息" prop="syYhPenaltyInterest" key="syYhPenaltyInterest" :width="130"
                align="center">
                <template #default="{ row }">
                    {{ numFor(row.syYhPenaltyInterest) }}
                </template>
            </el-table-column>
            <el-table-column label="实还本金" prop="ychPrincipal" key="ychPrincipal" :width="100" align="center">
                <template #default="{ row }">
                    {{ numFor(row.ychPrincipal) }}
                </template>
            </el-table-column>
            <el-table-column label="实还利息" prop="ychInterest" key="ychInterest" :width="100" align="center">
                <template #default="{ row }">
                    {{ numFor(row.ychInterest) }}
                </template>
            </el-table-column>
            <el-table-column label="实还罚息" prop="ychPenaltyInterest" key="ychPenaltyInterest" align="center">
                <template #default="{ row }">
                    {{ numFor(row.ychPenaltyInterest) }}
                </template>
            </el-table-column>
            <el-table-column label="实还金额" prop="ychMoney" key="ychMoney" align="center">
                <template #default="{ row }">
                    {{ numFor(row.ychMoney) }}
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 10" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>
<script setup>
import { selectRepaymentPlan } from "@/api/details/details";
const route = useRoute()
const { proxy } = getCurrentInstance();
const sortOrder = ref(1)
const dataList = ref([])
const total = ref(0)
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        yhDate: undefined,
        caseId: route.params.caseId,
    }
})
const { queryParams } = toRefs(data)
getList();
function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    selectRepaymentPlan(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    })
}
//排序判断
function getSortChange(sortData) {
    if (sortData) {
        sortOrder.value = proxy.orderEnum[sortData.order];
    }
    getList();
}

//导出还款计划
function exportRepayPlan() {
    let req = JSON.parse(JSON.stringify(queryParams.value))
    delete queryParams.value.pageNum
    delete queryParams.value.pageSize
    proxy.downloadforjson("/caseManage/management/retrieval/exportData", req, `${route.params.caseId}还款计划表.xlsx`);
}


function numFor(val) {
    return val ? proxy.numFilter(val || 0) : ''
}
function disabledDate(time) {
    return time.getTime() >= Date.now()
}
</script>