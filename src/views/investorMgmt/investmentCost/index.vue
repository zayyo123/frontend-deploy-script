<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
            <!-- <el-form-item label="转让方名称" prop="ownerId">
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
            </el-form-item> -->
            <el-form-item label="资产批次号" prop="batchNo">
                <el-select v-model="queryParams.batchNo" placeholder="请输入或选择批次号" multiple collapse-tags
                    collapse-tags-tooltip clearable filterable :reserve-keyword="false" @focus="getBatchList"
                    style="width: 280px">
                    <el-option v-for="item in batchsOptions" :key="item.info" :label="item.info" :value="item.info" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产包名称" prop="packageName">
                <el-select v-model="queryParams.packageName" multiple collapse-tags collapse-tags-tooltip clearable
                    placeholder="请输入或选择资产包名称" filterable style="width: 280px">
                    <el-option v-for="item in backOptions" :key="item.batchNum" :label="item.packageName"
                        :value="item.batchNum" />
                </el-select>
            </el-form-item>
            <el-form-item label="月份">
                <el-date-picker style="width:280px" v-model="queryParams.month" value-format="YYYY-MM"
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
            <el-table-column label="资产批次号" prop="batchNo" align="center" v-if="columns[0].visible" />
            <el-table-column label="资产包名称" prop="packageName" align="center" v-if="columns[1].visible" />
            <el-table-column label="月份" prop="targetMonth" align="center" v-if="columns[2].visible" />
            <el-table-column label="回款目标/元" prop="repaymentTarget" :formatter="row => numFilter(row.repaymentTarget)"
                align="center" v-if="columns[3].visible" />
            <el-table-column label="费率设置" align="center" v-if="columns[4].visible">
                <template #default="{ row }">
                    <el-tooltip 
                        placement="top" 
                        effect="dark" 
                        :disabled="getValidRates(row).length === 0">
                        <template #content>
                            <div v-for="item in getValidRates(row)" :key="item.id">
                                {{ item.rateCategory }}: {{ item.rate }}%
                            </div>
                        </template>
                        <span :style="{ color: getValidRates(row).length > 0 ? '#409eff' : '' }">
                            {{ getValidRates(row).length > 0 ? getValidRates(row).length + '项' : '未设置' }}
                        </span>
                    </el-tooltip>
                </template>
            </el-table-column>
            <el-table-column label="更新时间" align="center" v-if="columns[5].visible">
                <template #default="{ row }">
                    <span>{{ parseTime(row.updateTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
                </template>
            </el-table-column>
            <el-table-column label="更新人" prop="updater" align="center" v-if="columns[6].visible" />
            <el-table-column label="操作" prop="" align="center" width="180px">
                <template #default="{ row }">
                    <el-button type="text" v-if="checkPermi(['investorMgmt:investmentCost:edit'])"
                        @click="handleUpdate(row)">编辑</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <addInvestmentDrawer ref="addInvestmentDrawerRef" @refresh="getList" />
    </div>
</template>

<script setup name="InvestmentCost">
import { checkPermi } from "@/utils/permission";
import { getInvestmentCostListApi } from "@/api/investorMgmt/investmentCost.js";
import { getBatchNums } from '@/api/assets/casemanage';
import addInvestmentDrawer from "./drawer/addInvestmentDrawer.vue";
import { getManageAndBatchApi } from '@/api/options';
import { assetOwnerList, getDictProductType, } from "@/api/assets/assetside";
import { formatParamsArray, parseTime } from "@/utils/ruoyi";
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
    { "key": 0, "label": "资产批次号", "visible": true },
    { "key": 1, "label": "资产包名称", "visible": true },
    { "key": 2, "label": "月份", "visible": true },
    { "key": 3, "label": "回款目标/元", "visible": true },
    { "key": 4, "label": "费率设置", "visible": true },
    { "key": 5, "label": "更新时间", "visible": true },
    { "key": 6, "label": "更新人", "visible": true }
])

// 获取有效的费率列表
function getValidRates(row) {
    if (!row.investmentRateSettingList) return [];
    return row.investmentRateSettingList.filter(item => item.rate != null);
}

//获取列表
function getList() {
    loading.value = true;
    // 处理其他数组参数
    const reqForm = formatParamsArray(queryParams.value, [])
    
    // 手动处理月份参数,拆分为startMonth和endMonth,格式为YYYY.MM
    if (queryParams.value.month && Array.isArray(queryParams.value.month) && queryParams.value.month.length === 2) {
        reqForm.startMonth = queryParams.value.month[0]
        reqForm.endMonth = queryParams.value.month[1]
    }
    // 删除原始的month字段
    delete reqForm.month
    
    getInvestmentCostListApi(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finally(() => loading.value = false);
}
getList();

// 打开新增/编辑抽屉
function handleUpdate(row) {
    proxy.$refs["addInvestmentDrawerRef"].openDrawer(row ? { row } : null);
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