<template>
    <div class="mt20">
        <el-form class="form-content h-50 mt20" :model="queryParams" :class="{ 'h-auto': showSearch }" ref="queryRef"
            inline label-width="82px">
            <el-form-item label="借据号" prop="contractNo">
                <el-input v-model="queryParams.contractNo" placeholder="请输入借据号" clearable style="width: 240px"
                    @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="姓名" prop="clientName">
                <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
                    @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="证件号码" prop="clientIdcard">
                <el-input v-model="queryParams.clientIdcard" placeholder="请输入证件号码" clearable style="width: 240px"
                    @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="申请时间" prop="createTime">
                <el-date-picker v-model="queryParams.createTime" style="width: 240px" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期"></el-date-picker>
            </el-form-item>
            <el-form-item label="审核时间" prop="auditTime">
                <el-date-picker v-model="queryParams.auditTime" style="width: 240px" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期"></el-date-picker>
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
            <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </div>
        <div class="operation-area">
            <el-button type="success" :disabled="ids.length == 0" @click="handlePass(0)" plain>通过</el-button>
            <el-button type="warning" :disabled="ids.length == 0" @click="handlePass(1)" plain>不通过</el-button>
            <right-toolbar :columns="columns" @queryTable="getList" v-model:showSearch="showSearch"></right-toolbar>
        </div>
        <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
            <el-tab-pane label="待处理" name="2"></el-tab-pane>
            <el-tab-pane label="已同意" name="0"></el-tab-pane>
            <el-tab-pane label="未同意" name="1"></el-tab-pane>
            <el-tab-pane label="全部" name="all"></el-tab-pane>
        </el-tabs>
        <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="30" align="right" />
            <el-table-column align="center" prop="caseId" label="案件ID" width="100" v-if="columns[0].visible" />
            <el-table-column align="center" prop="contractNo" label="借据号" v-if="columns[1].visible" />
            <el-table-column align="center" prop="borrowerName" label="借款人" v-if="columns[2].visible" />
            <el-table-column align="center" prop="clientIdcard" label="证件号码" v-if="columns[3].visible" />
            <el-table-column align="center" prop="clientPhone" label="手机号码" v-if="columns[4].visible" />
            <el-table-column align="center" prop="settlementAmount" label="结清金额" v-if="columns[5].visible">
                <template #default="{ row }">
                    {{ proxy.numFilter(row.settlementAmount || 0) }}
                </template>
            </el-table-column>
            <el-table-column align="center" prop="clearDate" label="结清时间" v-if="columns[6].visible" />
            <el-table-column align="center" prop="createTime" label="申请时间" v-if="columns[7].visible" />
            <el-table-column align="center" prop="creatBy" label="操作人" v-if="columns[8].visible" />
            <el-table-column align="center" prop="createTime" label="操作时间" v-if="columns[9].visible" />
            <el-table-column align="center" prop="status" width="120px" label="状态" v-if="columns[10].visible" />
            <el-table-column label="操作" width="150px">
                <template #default="{ row }">
                    <div v-if="row.status != '已退案关闭'">
                        <el-button type="text" @click="handlePass(0, row)">通过</el-button>
                        <el-button type="text" @click="handlePass(1, row)">不通过</el-button>
                        <el-button type="text" @click="handleDownload(row)">下载结清证明</el-button>
                        <el-button type="text" @click="handleReason(row)">原因</el-button>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <noPass ref="noPassRef" />
    </div>
</template>
<script setup>
import noPass from '../dialog/noPass';
const { proxy } = getCurrentInstance()
const showSearch = ref(false);
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        contractNo: undefined,
        clientName: undefined,
        clientIdcard: undefined,
        createTime: undefined,
        auditTime: undefined,
    },
})
const total = ref(0)
const dataList = ref([])
const ids = ref([])
const activeTab = ref('all')
const columns = ref([
    { key: 0, label: `案件ID`, visible: true, width: 11 },
    { key: 1, label: `借据号`, visible: true, width: 11 },
    { key: 2, label: `借款人`, visible: true, width: 11 },
    { key: 3, label: `证件号码`, visible: true, width: 11 },
    { key: 4, label: `手机号码`, visible: true, width: 11 },
    { key: 5, label: `结清金额`, visible: true, width: 11 },
    { key: 6, label: `结清时间`, visible: true, width: 11 },
    { key: 7, label: `申请时间`, visible: true, width: 11 },
    { key: 8, label: `操作人`, visible: true, width: 11 },
    { key: 9, label: `操作时间`, visible: true, width: 11 },
    { key: 10, label: `状态`, visible: true, width: 11 },
])
const { queryParams } = toRefs(data)

// 获取数据
function getList() {

}
//搜索
function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
}
//重置
function resetQuery() {
    proxy.resetForm("queryRef");
    handleQuery();
}

// 列表选中
function handleSelectionChange(selection) {
    ids.value = selection.map(item => item.id)
}

// 下载结清证明
function handleDownload(row) {

}
// 原因
function handleReason(row) {

}

// 处理通过、不通过
function handlePass(type, row) {
    // 0：通过   1：不通过
    const reqForm = {}
    if (type == 1) {
        proxy.$refs['noPassRef'].openDialog()
    }
}

</script>
<style lang="scss" scoped>
.h-50 {
    height: 50px;
}

.form-content {
    overflow: hidden;
}

.h-auto {
    height: auto !important;
}
</style>
<style lang="scss">
.operation-area {
    position: relative;
    height: 32px;

    .top-right-btn {
        top: 0;
    }
}
</style>