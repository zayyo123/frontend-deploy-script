<template>
    <div class="mt20">
        <el-form :class="`${!showSearch && 'form-h50'} `" :model="queryParams" inline label-width="auto">
            <el-form-item label="发函批次号" prop="batchNum">
                <el-input v-model="queryParams.batchNum" placeholder="请输入发函批次号" style="width: 320px;" />
            </el-form-item>
            <el-form-item label="模板名称" prop="templateName">
                <el-input v-model="queryParams.templateName" placeholder="请输入模板名称" style="width: 320px;" />
            </el-form-item>
            <el-form-item label="发函人" prop="createBy">
                <el-input v-model="queryParams.createBy" placeholder="请输入发函人" style="width: 320px;" />
            </el-form-item>
            <el-form-item label="审核状态" prop="examineState">
                <el-select v-model="queryParams.examineState" placeholder="请选择审核状态" clearable filterable
                    style="width: 320px">
                    <el-option v-for="(v, i) in sendLetterStatus3Enum" :key="v" :label="v" :value="i" />
                </el-select>
            </el-form-item>
            <el-form-item label="模板类型" prop="classifyLabel">
                <el-cascader :key="cascaderKey" style="width: 320px" v-model="queryParams.classifyLabel"
                    :props="{ multiple: true }" :options="classifyLabelOptions" collapse-tags filterable
                    collapse-tags-tooltip placeholder="请选择模板类型" />
            </el-form-item>
            <el-form-item label="创建时间" prop="createTime">
                <el-date-picker v-model="queryParams.createTime" style="width: 320px" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item label="处理时间" prop="updateTime">
                <el-date-picker v-model="queryParams.updateTime" style="width: 320px" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
        </el-form>

        <div class="text-center">
            <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
            <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </div>
        <div class="operation-revealing-area  mb8">
            <!-- <el-button :disabled="!selectedArr.length" v-if="checkPermi(['assets:caseApprove:sendLetterPass'])"
                type="primary" plain @click="handleAuit()">批量审核</el-button> -->
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </div>

        <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
            <el-table-column label="发函批次号" prop="batchNum" align="center" min-width="120" v-if="columns[0].visible" />
            <el-table-column label="审核状态" prop="examineState" align="center" width="120"
                :formatter="row => sendLetterStatus3Enum[row.status]" v-if="columns[1].visible" />
            <el-table-column label="模板类型" prop="classifyLabel" align="center" min-width="120"
                v-if="columns[2].visible" />
            <el-table-column label="模板名称" prop="templateName" align="center" min-width="120"
                v-if="columns[3].visible" />
            <el-table-column label="发函人" prop="createBy" align="center" width="120" v-if="columns[4].visible" />
            <el-table-column label="创建时间" prop="createTime" align="center" width="160" v-if="columns[5].visible" />
            <el-table-column label="处理时间" prop="updateTime" align="center" width="160" v-if="columns[6].visible" />
            <el-table-column label="函件量" prop="quantity" align="center" width="100" v-if="columns[7].visible">
                <template #default="{ row }">
                    <el-button @click="toQantity(row)" :disabled="!checkPermi(['assets:caseApprove:quantity'])"
                        type="text">{{ row.quantity }}</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <SendLetterAuit ref="SendLetterAuitRef" />
    </div>
</template>

<script setup>
import { checkPermi } from "@/utils/permission";
import { sendLetterStatus3Enum } from "@/utils/enum";
import { getLetterListApi } from "@/api/approval/sendLetter";
import SendLetterAuit from "../dialog/sendLetterAuit.vue";
import { getClassifyLabelApi } from "@/api/options.js";

const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
});
const route = useRoute()
const router = useRouter()
const cascaderKey = ref(+new Date());
const rangFields = ["createTime", "updateTime"]; //范围字段
const emit = defineEmits();
const { proxy } = getCurrentInstance();
const allQuery = ref(false);

const showSearch = ref(false);
const dataList = ref([]);
const selectedArr = ref([])
const classifyLabelOptions = ref([])
const total = ref(0);
const loading = ref(false);

//列显示/隐藏
const columns = ref([
    { "key": 0, "label": "发函批次号", "visible": true },
    { "key": 1, "label": "审核状态", "visible": true },
    { "key": 2, "label": "模板类型", "visible": true },
    { "key": 3, "label": "模板名称", "visible": true },
    { "key": 4, "label": "发函人", "visible": true },
    { "key": 5, "label": "创建时间", "visible": true },
    { "key": 6, "label": "处理时间", "visible": true },
    { "key": 7, "label": "函件量", "visible": true }
]);
//获取列表
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(queryParams.value, rangFields)
    if (queryParams.value.classifyLabel) {
        const classifyIds = queryParams.value.classifyLabel.map((item) => item.toString().replace(",", "/"));
        reqForm.classifyLabel = classifyIds.toString();
    }

    loading.value = true
    getLetterListApi(reqForm).then((res) => {
        total.value = res.total;
        dataList.value = res.rows;
    }).finally(() => loading.value = false);
}

//搜索
function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
}

//重置
function resetQuery() {
    cascaderKey.value = +new Date()
    queryParams.value = {
        pageNum: 1,
        pageSize: 10
    }
    handleQuery();
}

//选择列表
function handleSelectionChange(selection) {
    selectedArr.value = selection;

}
getClassifyLabelFun()
function getClassifyLabelFun() {
    getClassifyLabelApi().then(res => {
        classifyLabelOptions.value = res.data
    })
}

//表格行能否选择
function checkSelectable() {
    return !allQuery.value;
}

function toQantity(row) {
    const query = { id: row.id, path: route.path }
    const path = `/caseApprove/qantityInfo`
    router.push({ path, query })
}

//审核操作
function handleAuit(row) {
    const data = { letterIds: row ? [row.id] : selectedArr.value.map(v => v.id), ids: null }
    proxy.$refs['SendLetterAuitRef'].openDialog(data)
}
// 跳转详情
function toDetails(row) {
    const path = `/assets/caseManage-details/caseDetails/${row.caseId}`
    router.push({ path })
}

</script>

<style lang="scss" scoped></style>
