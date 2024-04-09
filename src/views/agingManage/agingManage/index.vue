<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="100px">
            <el-form-item prop="caseId" label="案件ID">
                <el-input style="width:240px" placeholder="请输入案件ID" />
            </el-form-item>
            <el-form-item prop="clientName" label="借款人">
                <el-input style="width:240px" placeholder="请输入借款人" />
            </el-form-item>
            <el-form-item prop="transferor" label="转让方">
                <el-select style="width:240px;" placeholder="请选择转让方">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="entrustingCaseBatchNum" label="委案批次号">
                <el-select style="width:240px;" placeholder="请选择委案批次号">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="" label="剩余时效">
                <div class="input-list">
                    <el-input placeholder="请输入(天)" class="input-item" />
                    <span class="transverse-line">-</span>
                    <el-input placeholder="请输入(天)" class="input-item" />
                </div>
            </el-form-item>
            <el-form-item prop="" label="剩余总额">
                <div class="input-list">
                    <el-input placeholder="请输入(金额)" class="input-item" />
                    <span class="transverse-line">-</span>
                    <el-input placeholder="请输入(金额)" class="input-item" />
                </div>
            </el-form-item>
            <el-form-item prop="" label="最近联系方式">
                <el-input style="width:240px" placeholder="请输入最近联系方式" />
            </el-form-item>
            <el-form-item prop="" label="最近联系时间">
                <el-date-picker v-model="queryParams.createTime" value-format="YYYY-MM-DD" type="daterange" clearable
                    unlink-panels range-separator="-" start-placeholder="开始时间" end-placeholder="结束时间"
                    style="width: 240px" />
            </el-form-item>
            <el-form-item prop="teamName" label="机构名称">
                <el-select style="width:240px;" placeholder="请选择机构名称">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="assetBatch" label="资产批次号">
                <el-select style="width:240px;" placeholder="请选择资产批次号">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
                <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area">
            <el-button class="mb10" type="primary" @click="handleDownload()">导出</el-button>
            <selectedPage>
                <template #content>
                    <span>
                        <span>剩余债权总额(元)：</span>
                        <span>案件数量(个)：</span>
                    </span>
                </template>
            </selectedPage>
        </div>
        <el-tabs>
            <el-tab-pane v-for="item in tabs" :key="item.code" :label="item.info" :name="item.code" />
        </el-tabs>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="" label="案件ID" width="90" />
                <el-table-column prop="" label="剩余时效" width="110" sortable />
                <el-table-column prop="" label="借款人" width="110" />
                <el-table-column prop="" label="转让方" />
                <el-table-column prop="" label="资产批次号" width="110" />
                <el-table-column prop="" label="委案批次号" width="110" />
                <el-table-column prop="" label="剩余应还债权总额" width="140" />
                <el-table-column prop="" label="机构名称" width="110" />
                <el-table-column prop="" label="案件状态" width="90" />
                <el-table-column prop="" label="最近一次跟进时间" width="160" />
                <el-table-column prop="" label="最近一次跟进方式" width="140" />
                <el-table-column prop="" label="最近一次跟进内容" width="140" />
                <el-table-column label="操作" width="110" fixed="rigth">
                    <template #default="{ row }">
                        <div>
                            <el-button @click="check(row)">查看详情</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
        </div>
    </div>
</template>
<script setup name="agingManage">
const { proxy } = getCurrentInstance()
const tabs = ref([
    { code: '0', info: '近1年' },
    { code: '1', info: '近2年' },
    { code: '2', info: '近3年' },
    { code: 'all', info: '全部' },
])
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        caseId: undefined,
        clientName: undefined,
        transferor: undefined,
        entrustingCaseBatchNum: undefined,
        teamName: undefined,
    },
    dataList: [],
    ids: [],
    total: 0,
    loading: false
})
const { queryParams, dataList, ids, total, loading } = toRefs(data)
function getList() {

}
function check(row) {

}
// 导出
function handleDownload() {

}
function resetQuery() {
    proxy.resetForm('queryRef')
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
        caseId: undefined,
        clientName: undefined,
        transferor: undefined,
        entrustingCaseBatchNum: undefined,
        teamName: undefined,
    }
    getList()
}
function handleQuery() {
    getList()
}
</script>
<style lang="scss" scoped>
.input-list {
    display: flex;

    .input-item {
        width: 108px;
    }

    .transverse-line {
        margin: 0 10px;
    }
}
</style>