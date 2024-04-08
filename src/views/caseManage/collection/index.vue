<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="90px">
            <el-form-item prop="" label="案件ID">
                <el-input style="width:240px;" placeholder="请输入案件ID" />
            </el-form-item>
            <el-form-item prop="" label="姓名">
                <el-input style="width:240px;" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item prop="" label="身份证号">
                <el-input style="width:240px;" placeholder="请输入身份证号" />
            </el-form-item>
            <el-form-item prop="" label="催收状态">
                <el-select style="width:240px;" placeholder="请选择催收状态">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="" label="催收机构">
                <el-select style="width:240px;" placeholder="请选择催收机构">
                    <el-option />
                </el-select>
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
                    <span>案件数量：<i>123</i></span>
                    <span>初始债权总额：<i>123</i></span>
                    <span>初始债权本金：<i>123</i></span>
                    <span>回款金额：<i>123</i></span>
                    <span>剩余债权本金：<i>123</i></span>
                    <span>剩余债权总额：<i>123</i></span>
                </span>
            </template>
        </selectedPage>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="" label="案件ID"></el-table-column>
                <el-table-column prop="" label="跟进状态"></el-table-column>
                <el-table-column prop="" label="催收状态"></el-table-column>
                <el-table-column prop="" label="姓名" />
                <el-table-column prop="" label="身份证号码" />
                <el-table-column prop="" label="初始债权总额" />
                <el-table-column prop="" label="剩余债权总额" />
                <el-table-column prop="" label="回款金额" />
                <el-table-column prop="" label="回款率" />
                <el-table-column prop="" label="机构" />
                <el-table-column prop="" label="催收员" />
                <el-table-column prop="" label="跟进次数" />
                <el-table-column prop="" label="最近一次跟进时间" />
            </el-table>
        </div>
    </div>
</template>
<script setup name="collection">

const tableData = reactive({
    ids: [],
    total: 0,
    dataList: [],
})
const tabs = ref([
    { code: 'all', info: '全部催收状态', count: 0 },
    { code: '0', info: '重点跟进', count: 0 },
    { code: '1', info: '失联跟进', count: 0 },
    { code: '2', info: '每日跟进', count: 0 },
    { code: '3', info: '难联户', count: 0 },
    { code: '4', info: '特殊状态', count: 0 },
    { code: '5', info: '待跟进', count: 0 },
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