<template>
    <div class="app-container">
        <el-form :model="queryParams" ref="queryRef">
            <el-form-item label="转让方名称" prop="ownerId">
                <el-select v-model="queryParams.ownerId" clearable filterable :reserve-keyword="false"
                    placeholder="请选择转让方" style="width: 240px">
                    <el-option v-for="asstes in asstesList" :key="asstes.id" :label="asstes.name" :value="asstes.id" />
                </el-select>
            </el-form-item>
            <el-form-item label="产品类型" prop="produceName">
                <el-select v-model="queryParams.produceName" filterable style="width: 240px" :reserve-keyword="false"
                    placeholder="请输入产品方名称" @focus="getProduceOptionsFun()">
                    <el-option v-for="item in produceOptions" :key="item.code" :label="item.info" :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产批次号" prop="batchNum">
                <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable
                    :reserve-keyword="false" @focus="getBatchList" style="width: 240px">
                    <el-option v-for="item in batchsOptions" :key="item.info" :label="item.info" :value="item.info" />
                </el-select>
            </el-form-item>
            <el-form-item label="月份">
                <el-date-picker style="width:240px" v-model="queryParams.date" value-format="YYYY-MM-DD"
                    type="monthrange" range-separator="-" start-placeholder="开始月份" end-placeholder="结束月份" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">查询</el-button>
                <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
            </el-form-item>
        </el-form>
        <div class="mb20">
            <el-button v-if="checkPermi(['investorMgmt:investmentCost:add'])" type="primary" :loading="loading"
                :disabled="!selectedArr.length" plain @click="handleUpdate()">新增</el-button>
        </div>
        <el-table v-loading="loading" :data="dataList" ref="multipleTableRef">
            <el-table-column label="投资人" prop="" align="center" v-if="columns[0].visible" />
            <el-table-column label="资产批次号" prop="" align="center" v-if="columns[0].visible" />
            <el-table-column label="月份" prop="" align="center" v-if="columns[0].visible" />
            <el-table-column label="回款目标" prop="" align="center" v-if="columns[0].visible" />
            <el-table-column label="处置费点值" prop="" align="center" v-if="columns[0].visible" />
            <el-table-column label="其他费用1" prop="" align="center" v-if="columns[0].visible" />
            <el-table-column label="其他费用2" prop="" align="center" v-if="columns[0].visible" />
            <el-table-column label="操作" prop="" align="center" width="180px">
                <template #default="{ row }">
                    <el-button type="text" v-if="checkPermi(['investorMgmt:investmentCost:edit'])"
                        @click="handleUpdate([row])">编辑</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <CostInfo ref="CostInfoRef" @parentgetList="getList" />
    </div>
</template>

<script setup name="investorMgmtIndex">
import { checkPermi } from "@/utils/permission";
import { gitInvestorList } from "@/api/investorMgmt/investorMgmtIndex";
import { getBatchNums } from '@/api/assets/casemanage';
import CostInfo from "./dialog/costInfo";
const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);

//查询参数
const queryParams = reactive({
    pageNum: 1,
    pageSize: 10,
});

// 选中的数据
const selectedArr = ref([])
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
//获取列表
function getList() {
    loading.value = true;
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    gitInvestorList(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finllay(() => loading.value = false);
}
getList();

function handleUpdate(row) {
    const data = { row, title: row ? '添加' : '编辑' }
    proxy.$refs["CostInfoRef"].opendialog(data);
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
    packageNameList.value = []
    getList();
}

//获取转让方列表
function getAssetOwnerList() {
    assetOwnerList().then((res) => {
        asstesList.value = res.data;
    });
}
getAssetOwnerList();

function getProduceOptionsFun() {
    getDictProductType().then((res) => {
        produceOptions.value = res.data;
    })
}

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