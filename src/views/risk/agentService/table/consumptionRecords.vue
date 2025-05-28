<template>
    <div>
        <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="100px">
            <el-form-item label="日期：" prop="date">
                <el-date-picker v-model="queryParams.date" type="month" value-format="YYYY-MM" style="width: 320px" />
            </el-form-item>
            <el-form-item prop="teamId" label="机构名称">
                <el-select v-model="queryParams.teamIdList" multiple collapse-tags collapse-tags-tooltip
                    @change="handleChangeTeam" placeholder="请选择机构名称" clearable filterable :reserve-keyword="false"
                    style="width: 320px">
                    <el-option-group v-for="group in teamOptions" :key="group.label" :label="group.label">
                        <el-option v-for="item in group.children" :key="item.label" :label="item.label"
                            :value="item.id" />
                    </el-option-group>
                </el-select>
            </el-form-item>
            <el-form-item label="坐席类型：" prop="seatType">
                <el-select v-model="queryParams.seatType" placeholder="请选择坐席类型" style="width: 320px">
                    <el-option v-for="(v, i) in seatTypeEnum" :key="item" :label="v" :value="i" />
                </el-select>
            </el-form-item>
            <el-form-item label="sip账号：" prop="sipAccount">
                <el-input v-model="queryParams.sipAccount" placeholder="请输入坐席账号" clearable style="width: 320px"
                    @keyup.enter="antiShake(handleQuery)" />
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
            <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </div>
        <div>
            <el-button v-if="checkPermi(['agentService:consumptionRecords:export'])" type="primary"
                @click="antiShake(handleExport)">导出明细</el-button>
        </div>
        <div class="mt10">
            <p>坐席当月累计消费金额：{{ numFilter(amount?.totalConsumption) }}元，坐席剩余余额：{{ numFilter(amount?.balance) }}元</p>
        </div>
        <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange"
            class="mt10">
            <el-table-column label="sip账号" align="center" prop="sipAccount" min-width="120" />
            <el-table-column label="机构名称" align="center" prop="teamName" min-width="120" />
            <el-table-column label="坐席类型" align="center" prop="seatType" width="120"
                :formatter="row => seatTypeEnum[row.seatType]" />
            <el-table-column label="套餐名称" align="center" prop="packageName" min-width="120" />
            <el-table-column label="套餐月租（元/月）" align="center" prop="monthlyFee" width="140">
                <template #default="{ row }">
                    {{ numFilter(row.monthlyFee) }}
                </template>
            </el-table-column>
            <el-table-column label="套餐含免费时长（分钟）" align="center" prop="freeDuration" width="180" />
            <el-table-column label="总拨打时长(分钟)" align="center" prop="totalCallDuration" width="140" />
            <el-table-column label="单价(元/分钟)" align="center" prop="unitPrice" width="120">
                <template #default="{ row }">
                    {{ numFilter(row.unitPrice) }}
                </template>
            </el-table-column>
            <el-table-column label="合计(元)" align="center" prop="totalCost" width="120">
                <template #default="{ row }">
                    {{ numFilter(row.totalCost) }}
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>

<script setup>
import { checkPermi } from "@/utils/permission";
import { settleList, selectListCost } from "@/api/settlement/agentService";
import { numFilter } from "@/utils/common";
import { seatTypeEnum } from "@/utils/enum";
import { getTeamTree } from "@/api/team/team";
const teamOptions = ref([])
const { proxy } = getCurrentInstance();
const total = ref(0);
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
    date: getCurrentYearMonth(),
});
const loading = ref(false);
const dataList = ref([]);
const amount = ref(undefined);
const rangeFields = [];
const selectedArr = ref([]);
async function handleQuery() {
    queryParams.value.pageNum = 1;
    nextTick(() => {
        getList();
    })
};

async function resetQuery() {
    proxy.$refs["queryRef"].resetFields();
    nextTick(() => {
        getList();
    })
}

async function handleSelectionChange(selection) {
    selectedArr.value = selection;
}

async function getAmount(query) {
    try {
        const res = await selectListCost(query);
        if (res.code == 200) {
            amount.value = res.data;
        }
    } catch (error) {
        console.error(error);
    }
}

async function getList() {
    loading.value = true;
    const query = proxy.addFieldsRange(queryParams.value, rangeFields);
    try {
        delete query.teamIdList
        const res = await settleList(query);
        if (res.code == 200) {
            dataList.value = res.rows;
            total.value = res.total;
        }
        await getAmount(query);
    } finally {
        loading.value = false;
    }
};
getList();

async function handleExport() {
    const query = proxy.addFieldsRange(queryParams.value, rangeFields);
    delete query.teamIdList
    const reqForm = { consumptionRecordRequest: query };
    proxy.downloadforjson("/caseManage/settle/export", reqForm, `消费记录.xlsx`);
}
// 获取机构
getTeamTreeFun()
function getTeamTreeFun() {
    getTeamTree().then((res) => {
        teamOptions.value = res.data;
    })
}

// 选择机构
function handleChangeTeam() {
    nextTick(() => {
        if (queryParams.value.teamIdList) {
            const teamId = queryParams.value.teamIdList.map(v => v.split(":")[1])
            queryParams.value.teamId = String(teamId)
        }
    })
}

function getCurrentYearMonth() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // 确保月份是两位数
    return `${year}-${month}`;
}
</script>

<style lang="scss" scoped></style>