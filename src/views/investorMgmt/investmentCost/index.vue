<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
            <el-form-item label="转让方名称" prop="ownerId">
                <el-select v-model="queryParams.ownerId" clearable filterable :reserve-keyword="false" multiple
                    collapse-tags collapse-tags-tooltip placeholder="请选择转让方" style="width: 280px">
                    <el-option v-for="asstes in asstesList" :key="asstes.id" :label="asstes.name" :value="asstes.id" />
                </el-select>
            </el-form-item>
            <el-form-item label="产品类型" prop="produceName">
                <el-select v-model="queryParams.produceName" filterable style="width: 280px" multiple collapse-tags
                    collapse-tags-tooltip :reserve-keyword="false" placeholder="请输入产品方名称"
                    @focus="getProduceOptionsFun()">
                    <el-option v-for="item in produceOptions" :key="item.code" :label="item.info" :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产批次号" prop="batchNos">
                <el-select v-model="queryParams.batchNos" placeholder="请输入或选择批次号" multiple collapse-tags
                    collapse-tags-tooltip clearable filterable :reserve-keyword="false" @focus="getBatchList"
                    style="width: 280px">
                    <el-option v-for="item in batchsOptions" :key="item.info" :label="item.info" :value="item.info" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产包名称" prop="productName">
                <el-select v-model="queryParams.productName" multiple collapse-tags collapse-tags-tooltip clearable
                    placeholder="请输入或选择资产包名称" filterable style="width: 280px">
                    <el-option v-for="item in backOptions" :key="item.batchNum" :label="item.packageName"
                        :value="item.batchNum" />
                </el-select>
            </el-form-item>
            <el-form-item label="月份">
                <el-date-picker style="width:280px" v-model="queryParams.month" value-format="YYYY-MM-DD"
                    type="monthrange" range-separator="-" start-placeholder="开始月份" end-placeholder="结束月份" />
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">查询</el-button>
            <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </div>
        <div class="mb20">
            <el-button v-if="checkPermi(['investorMgmt:investmentCost:add'])" type="primary" :loading="loading" plain
                @click="handleUpdate()">新增</el-button>
        </div>
        <el-table v-loading="loading" :data="dataList" ref="multipleTableRef" max-height="60vh">
            <el-table-column label="投资人" prop="investor" align="center" v-if="columns[0].visible" />
            <el-table-column label="资产批次号" prop="batchNos" align="center" v-if="columns[0].visible" />
            <el-table-column label="月份" prop="targetMonth" align="center" v-if="columns[0].visible" />
            <el-table-column label="回款目标" prop="repaymentTarget" :formatter="row => numFilter(row.repaymentTarget)"
                align="center" v-if="columns[0].visible" />
            <el-table-column label="处置费点值" prop="disposalFeeRate" align="center" v-if="columns[0].visible">
                <template #default="{ row }">
                    {{ row.disposalFeeRate == null ? '--' : `${row.disposalFeeRate}%` }}
                </template>
            </el-table-column>
            <el-table-column label="其他费用1" prop="otherFeeOne" align="center" v-if="columns[0].visible">
                <template #default="{ row }">
                    {{ row.otherFeeOne == null ? '--' : `${row.otherFeeOne}%` }}
                </template>
            </el-table-column>
            <el-table-column label="其他费用2" prop="otherFeeTwo" align="center" v-if="columns[0].visible">
                <template #default="{ row }">
                    {{ row.otherFeeTwo == null ? '--' : `${row.otherFeeTwo}%` }}
                </template>
            </el-table-column>
            <el-table-column label="操作" prop="" align="center" width="180px">
                <template #default="{ row }">
                    <el-button type="text" v-if="checkPermi(['investorMgmt:investmentCost:edit'])"
                        @click="handleUpdate(row)">编辑</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <CostInfo ref="CostInfoRef" :getList="getList" />
    </div>
</template>

<script setup name="InvestmentCost">
import { checkPermi } from "@/utils/permission";
import { getInvestmentCostListApi } from "@/api/investorMgmt/investmentCost.js";
import { getBatchNums } from '@/api/assets/casemanage';
import CostInfo from "./dialog/costInfo";
import { getManageAndBatchApi } from '@/api/options';
import { assetOwnerList, getDictProductType, } from "@/api/assets/assetside";
import { formatParamsArray } from "@/utils/ruoyi";
const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);

//查询参数
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
});

const backOptions = ref([])
// 选中的数据
const asstesList = ref([])
const produceOptions = ref([]); // 是否可以选
const batchsOptions = ref([])
//列表参数
const dataList = ref([]);
const total = ref(0);
const columns = ref([
    { "key": 0, "label": "投资人", "visible": true },
    { "key": 1, "label": "资产批次号", "visible": true },
    { "key": 2, "label": "月份", "visible": true },
    { "key": 3, "label": "回款目标", "visible": true },
    { "key": 4, "label": "处置费点值", "visible": true },
    { "key": 5, "label": "其他费用1", "visible": true },
    { "key": 6, "label": "其他费用2", "visible": true }
])
const rangFiles = ['month']
//获取列表
function getList() {
    loading.value = true;
    const reqForm = formatParamsArray(queryParams.value, rangFiles)
    getInvestmentCostListApi(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finally(() => loading.value = false);
}
getList();

function handleUpdate(row) {
    const data = { row, title: row ? '编辑' : '添加' }
    proxy.$refs["CostInfoRef"].openDialog(data);
}

//查询操作
function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
}

//重置操作
function resetQuery() {
    proxy.$refs["queryRef"].resetFields();
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
    };
    getList();
}

//获取转让方列表
function getAssetOwnerListFun() {
    assetOwnerList().then((res) => {
        asstesList.value = res.data;
    });
}
getAssetOwnerListFun();

function getProduceOptionsFun() {
    getDictProductType().then((res) => {
        produceOptions.value = res.data;
    })
}
//获取资产包
function getPackList() {
    getManageAndBatchApi().then((res) => {
        backOptions.value = res.data;
    });
}
getPackList();

//获取资产批次号
function getBatchList() {
    getBatchNums().then((res) => {
        batchsOptions.value = res.data;
    });
}
</script>
<style lang="scss" scoped>
.el-cascader {
    :deep(.el-cascader__tags) {
        left: -3px;
    }
}
</style>