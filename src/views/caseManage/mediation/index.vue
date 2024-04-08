<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="90px">
            <el-form-item prop="" label="案件ID">
                <el-input style="width:240px;" placeholder="请输入案件ID" />
            </el-form-item>
            <el-form-item prop="" label="姓名">
                <el-input style="width:240px;" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item prop="" label="身份证号码">
                <el-input style="width:240px;" placeholder="请输入身份证号码" />
            </el-form-item>
            <el-form-item>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area">
            <el-button type="primary" @click="handleDownload()">导出</el-button>
        </div>
        <el-tabs>
            <el-tab-pane v-for="item in tabs" :key="item.code" :label="item.info"
                :name="`${item.code}(${item.count})`" />
        </el-tabs>
        <selectedPage>
            <template #content>
                <span class="statistics-list">
                    <span>案件数量：<i>{{ statisticsObj.caseNum }}</i></span>
                    <span>初始债权总额：<i>{{ statisticsObj.initialTotalClaim }}</i></span>
                    <span>初始债权本金：<i>{{ statisticsObj.initialDebtPrincipal }}</i></span>
                    <span>回款金额：<i>{{ statisticsObj.paymentsMoney }}</i></span>
                    <span>剩余债权本金：<i>{{ statisticsObj.totalRemainingClaims }}</i></span>
                    <span>剩余债权总额：<i>{{ statisticsObj.residualDebtPrincipal }}</i></span>
                </span>
            </template>
        </selectedPage>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="" label="案件ID"></el-table-column>
                <el-table-column prop="" label="调解阶段"></el-table-column>
                <el-table-column prop="" label="姓名" />
                <el-table-column prop="" label="身份证号码" />
                <el-table-column prop="" label="初始债权总额" />
                <el-table-column prop="" label="剩余债权总额" />
                <el-table-column prop="" label="回款总金额" />
                <el-table-column prop="" label="机构" />
                <el-table-column prop="" label="调解员" />
                <el-table-column prop="" label="保全阶段" />
                <el-table-column prop="" label="最近一次跟进时间" />
            </el-table>
        </div>
    </div>
</template>
<script setup name="mediation">
const statisticsObj = ref({
    caseNum: 0,
    paymentsMoney: 0, // 
    initialTotalClaim: 0, // 初始债权总额
    initialDebtPrincipal: 0, // 初始债权本金
    totalRemainingClaims: 0,// 剩余债权总额
    residualDebtPrincipal: 0,// 剩余债权本金

})
const tableData = reactive({
    ids: [],
    total: 0,
    dataList: [],
})
const tabs = ref([
    { code: 'all', info: '全部调诉状态', count: 0 },
    { code: '0', info: '已提交调解材料', count: 0 },
    { code: '1', info: '已生成调解号', count: 0 },
    { code: '2', info: '已提交司法确认公示', count: 0 },
    { code: '3', info: '材料准备', count: 0 },
    { code: '4', info: '发起诉讼', count: 0 },
    { code: '5', info: '诉讼立案', count: 0 },
    { code: '6', info: '判决审理阶段', count: 0 },
    { code: '7', info: '判决公告', count: 0 },
    { code: '8', info: '申请执行立案', count: 0 },
    { code: '9', info: '已执行', count: 0 },
    { code: '10', info: '终本案件', count: 0 },
])
const loading = ref(false)
const data = reactive({
    queryParams: {
        pageNum: 1,
        pagrSize: 10
    }
})
const { queryParams } = toRefs(data)
const { total, dataList, ids } = toRefs(tableData)
function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
}

// 导出
function handleDownload() {

}

function resetQuery() {

}
function handleQuery() {

}
</script>
<style lang="scss" scoped>
.statistics-list {
    i {
        color: red;
        font-style: normal;
        margin-right: 10px;
    }
}
</style>