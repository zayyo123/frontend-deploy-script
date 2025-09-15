<template>
    <div class="app-container">
        <el-form :model="queryParams" ref="queryRef" label-width="120px" inline @submit.native.prevent>
            <el-form-item label="发函订单号" prop="serialNo">
                <el-input v-model="queryParams.serialNo" placeholder="请输入发函订单号" style="width: 320px" />
            </el-form-item>
            <el-form-item label="模板名称" prop="templateName">
                <el-input v-model="queryParams.templateName" placeholder="请输入模板名称" style="width: 320px" />
            </el-form-item>
            <el-form-item label="处理状态" prop="examineState">
                <el-select v-model="queryParams.examineState" placeholder="请输入或选择处理状态" clearable filterable
                    style="width: 320px">
                    <el-option v-for="(v, i) in sendLetterStatushandleEnum" :key="i" :label="v" :value="i" />
                </el-select>
            </el-form-item>
            <el-form-item label="创建时间" prop="createTime">
                <el-date-picker v-model="queryParams.createTime" value-format="YYYY-MM-DD" type="daterange"
                    range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px" />
            </el-form-item>
            <el-form-item label="处理时间" prop="updateTime">
                <el-date-picker v-model="queryParams.updateTime" value-format="YYYY-MM-DD" type="daterange"
                    range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px" />
            </el-form-item>
        </el-form>
        <div class="text-center mb20">
            <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </div>
        <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column label="订单号" align="center" prop="serialNo" />
            <el-table-column label="处理状态" align="center" prop="status">
                <template #default="{ row, $index }">
                    <el-popover placement="bottom" :width="500" :ref="`popover-${$index}`" trigger="click">
                        <template #reference>
                            <el-button @click="showPopover(row)" type="text">
                                {{ sendLetterStatushandleEnum[row.status] }}</el-button>
                        </template>
                        <el-table :data="gridData">
                            <el-table-column width="120" property="approveStart" label="处理状态"
                                :formatter="row => sendLetterStatus2Enum[row.approveStart]" />
                            <el-table-column width="220" property="approveTime" label="处理时间" />
                            <el-table-column width="150" property="reviewer" label="处理人" show-overflow-tooltip />
                        </el-table>
                    </el-popover>
                </template>
            </el-table-column>
            <el-table-column label="模板名称" align="center" prop="templateName" />
            <el-table-column label="最后处理人" align="center" prop="examineBy" />
            <el-table-column label="最后处理时间" align="center" prop="examineTime" />
            <el-table-column label="操作" align="center">
                <template #default="{ row }">
                    <el-button type="text" v-if="[0, 1].includes(row.status)" @click="handleAuit(row)">审核</el-button>
                    <el-button type="text" @click="handleDetail(row)">详情</el-button>
                    <el-button type="text" v-if="row.previewUrl" @click="handleDownload(row)">下载</el-button>
                </template>
            </el-table-column>
        </el-table>
        <SendLetterAuit ref="SendLetterAuitRef" :getList="getList" />
        <PreviewPdfInfo ref="PreviewPdfInfoRef" :getList="getList" />
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>

<script setup name="AduitBatchNum">
import { sendLetterStatus2Enum, sendLetterStatushandleEnum } from '@/utils/enum';
import SendLetterAuit from '../dialog/sendLetterAuit';
import { getLetterQuantityListApi } from '@/api/approval/sendLetter';
import { getProceList } from '@/api/lawyer/lawyer.js';
import PreviewPdfInfo from '../dialog/previewPdfInfo'
import { downloadFile } from '@/utils/common';
//全局变量
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const loading = ref(false);
const ids = ref([]);
//查询参数
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
});
//数据参数
const dataList = ref([]);
const total = ref(0);
//审核信息
const gridData = ref([]);

const rangFields = ['createTime', 'updateTime']
//获取列表
function getList() {
    const reqForm = proxy.addFieldsRange(queryParams.value, rangFields)
    loading.value = true;
    reqForm.letterId = route.query.id
    getLetterQuantityListApi(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finally(() => loading.value = false);
}
getList();

function handleAuit(row) {
    const data = { letterIds: [row.letterId], ids: [row.id] }
    proxy.$refs['SendLetterAuitRef'].openDialog(data)
}
//查询操作
function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
}

/** 多选框选中数据 */
function handleSelectionChange(selection) {
    ids.value = selection.map((item) => item.id);
}

//重置操作
function resetQuery() {
    proxy.$refs["queryRef"].resetFields();
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
        letterId: route.params.id,
    };
    getList();
}

//气泡框展示
function showPopover(row) {
    let req = { id: row.id, };
    getProceList(req).then((res) => {
        gridData.value = res.data;
    })
}

// 查看详情
async function handleDetail(row) {
    const data = {
        previewUrl: row.previewUrl,
        previewPages: row.previewPages
    }
    proxy.$refs['PreviewPdfInfoRef'].openDialog(data)
}

// 下载文件
function handleDownload(row) {
    if (row.previewUrl) {
        const fileName = `${row.serialNo || 'download'}_律师函.pdf`;
        downloadFile(row.previewUrl, fileName);
    } else {
        proxy.$modal.msgError('下载链接不存在');
    }
}
</script>

<style scoped>
.minus-left {
    margin-left: -40px;
}

.select-button {
    float: right;
}

.avatar_img {
    width: 45px;
    height: 45px;
}
</style>
