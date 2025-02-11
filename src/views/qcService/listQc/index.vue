<template>
    <div class="app-container">
        <el-form inline label-width="100px" :class="{ 'form-h50': !showSearch }" ref="queryRef">
            <el-form-item prop="caseId" label="案件ID">
                <el-input style="width:240px;" v-model="queryParams.caseId" placeholder="请输入案件ID" />
            </el-form-item>
            <el-form-item prop="caseId" label="呼叫时间">
                <el-input style="width:240px;" v-model="queryParams.caseId" placeholder="请输入呼叫时间" />
            </el-form-item>
            <el-form-item prop="caseId" label="主叫号码">
                <el-input style="width:240px;" v-model="queryParams.caseId" placeholder="请输入主叫号码" />
            </el-form-item>
            <el-form-item prop="caseId" label="被叫号码">
                <el-input style="width:240px;" v-model="queryParams.caseId" placeholder="请输入被叫号码" />
            </el-form-item>
            <el-form-item prop="caseId" label="机构名称">
                <el-select v-model="queryParams.caseId" style="width:240px;" placeholder="请选择机构名称">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="caseId" label="坐席标签">
                <el-select v-model="queryParams.caseId" style="width:240px;" placeholder="请选择坐席标签">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="caseId" label="客户标签">
                <el-select v-model="queryParams.caseId" style="width:240px;" placeholder="请选择客户标签">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="caseId" label="是否复检">
                <el-select v-model="queryParams.caseId" style="width:240px;" placeholder="请选择是否复检">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="caseId" label="复检结果">
                <el-select v-model="queryParams.caseId" style="width:240px;" placeholder="请选择复检结果">
                    <el-option />
                </el-select>
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button @click="antiShake(resetQuery)">重置</el-button>
            <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
        </div>
        <div class="operation-revealing-area mb20">
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
        </div>
        <div class="table-box">
            <el-table :data="dataList" :loading="loading">
                <el-table-column v-if="columns[0].visible" align="center" prop="id" sortable label="ID" />
                <el-table-column v-if="columns[1].visible" align="center" prop="callTime" sortable label="呼叫时间" />
                <el-table-column v-if="columns[2].visible" align="center" prop="caseId" sortable label="案件ID" />
                <el-table-column v-if="columns[3].visible" align="center" prop="callFrom" sortable label="主叫号码" />
                <el-table-column v-if="columns[4].visible" align="center" prop="callTo" sortable label="被叫号码" />
                <el-table-column v-if="columns[5].visible" align="center" prop="teamName" sortable label="机构名称" />
                <el-table-column v-if="columns[6].visible" align="center" prop="agentDuration" sortable label="通话时长" />
                <el-table-column v-if="columns[7].visible" align="center" prop="seatId" sortable label="坐席标签" />
                <el-table-column v-if="columns[8].visible" align="center" prop="keyword" sortable label="坐席关键词" />
                <el-table-column v-if="columns[9].visible" align="center" prop="customerId" sortable label="客户标签" />
                <el-table-column v-if="columns[10].visible" align="center" prop="clientKeyword" sortable label="客户关键词" />
                <el-table-column v-if="columns[11].visible" align="center" prop="person" sortable label="复检人" />
                <el-table-column v-if="columns[12].visible" align="center" prop="time" sortable label="复检时间" />
                <el-table-column v-if="columns[13].visible" align="center" prop="result" sortable label="复检结果" />
                <el-table-column fixed="right" label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button type="text" @click="check(row)">查看详情</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
    </div>
</template>

<script setup>
const route = useRoute()
const router = useRouter()
const data = reactive({
    queryParams: { pageNum: 1, pageSize: 10 }
})
const total = ref(1)
const dataList = ref([{
    id: 34,
    callTime: '2024-08-12',
    caseId: 54,
    callFrom: '19850022523',
    callTo: '18755034343',
    teamName: '测试机构',
    agentDuration: '234',
    seatId: '434',
    keyword: '32',
    customerId: 'fds',
    clientKeyword: 'fd',
    person: '佛挡杀',
    time: '2024-08-12',
    result: '成功',
}])
const loading = ref(false)
const showSearch = ref(false)
const { queryParams } = toRefs(data)
const columns = ref([
    { "key": 0, "label": "ID", "visible": true },
    { "key": 1, "label": "呼叫时间", "visible": true },
    { "key": 2, "label": "案件ID", "visible": true },
    { "key": 3, "label": "主叫号码", "visible": true },
    { "key": 4, "label": "被叫号码", "visible": true },
    { "key": 5, "label": "机构名称", "visible": true },
    { "key": 6, "label": "通话时长", "visible": true },
    { "key": 7, "label": "坐席标签", "visible": true },
    { "key": 8, "label": "坐席关键词", "visible": true },
    { "key": 9, "label": "客户标签", "visible": true },
    { "key": 10, "label": "客户关键词", "visible": true },
    { "key": 11, "label": "复检人", "visible": true },
    { "key": 12, "label": "复检时间", "visible": true },
    { "key": 13, "label": "复检结果", "visible": true }
])
function getList() {

}
function resetQuery() {
    queryParams.value = { pageNum: 1, pageSize: 10 }
    getList()
}
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}
function check(row) {
    router.push({ path: `/risk/list-qc/details/22`, query: { path: route.path } })
}
</script>

<style lang="scss" scoped></style>