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
                    <el-option v-for="(label, value) in examineStatusOptions" :key="value" :label="label" :value="value" />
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
        
        <!-- 操作按钮区域 -->
        <div class="handle-div mt20 mb8">
            <div class="left">
                <el-button plain :disabled="single" type="success" @click="batchPass">通过</el-button>
                <el-button plain :disabled="single" type="danger" @click="batchReject">不通过</el-button>
            </div>
            <div class="right">
                <el-button plain type="primary" @click="batchDownload">批量下载函件</el-button>
            </div>
        </div>
        <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column label="订单号" align="center" prop="serialNo" />
            <el-table-column label="处理状态" align="center" prop="status">
                <template #default="{ row, $index }">
                    <el-popover placement="bottom" :width="500" :ref="`popover-${$index}`" trigger="click">
                        <template #reference>
                            <el-tag :type="getExamineStatusType(row.status)" @click="showPopover(row)" style="cursor: pointer;">
                                {{ getExamineStatusText(row.status) }}
                            </el-tag>
                        </template>
                        <el-table :data="gridData">
                            <el-table-column width="120" property="approveStart" label="处理状态"
                                :formatter="row => getExamineStatusText(row.approveStart)" />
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
                    <el-button type="text" v-if="[2, 5].includes(row.status)" @click="handleAuit(row)">审核</el-button>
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
import SendLetterAuit from '../dialog/sendLetterAuit';
import { getLetterQuantityListApi, getAuitApi, getAuitListApi } from '@/api/approval/sendLetter';
import { getProceList } from '@/api/lawyer/lawyer.js';
import PreviewPdfInfo from '../dialog/previewPdfInfo'
import { downloadFile } from '@/utils/common';
import { useExamineStatus } from '@/utils/optionData';
//全局变量
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const loading = ref(false);
const ids = ref([]);
const selectedArr = ref([]);
const single = ref(true); // 是否可操作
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

// 使用审核状态管理 Composable
const {
    examineStatusOptions,
    getExamineStatusText,
    getExamineStatusType,
    fetchExamineStatusConfig
} = useExamineStatus();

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
    const data = { letterIds: [], ids: [row.id] }
    proxy.$refs['SendLetterAuitRef'].openDialog(data)
}
//查询操作
function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
}

/** 多选框选中数据 */
function handleSelectionChange(selection) {
    selectedArr.value = selection;
    ids.value = selection.map((item) => item.id);
    single.value = !(ids.value?.length > 0);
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

// 初始化时获取审核状态配置
fetchExamineStatusConfig()

// 批量通过
function batchPass() {
    if (ids.value.length === 0) {
        proxy.$modal.msgWarning("请选择要操作的数据");
        return;
    }
    
    // 先调用 getAuitListApi 获取数据
    const queryParams = {
        letterIds: [],
        ids: ids.value
    };
    
    loading.value = true;
    getAuitListApi(queryParams).then(res => {
        if (res.data && res.data.length) {
            // 获取数据成功后，弹出确认框
            const confirmMessage = "是否通过所选的发函申请？";
            
            return proxy.$modal.confirm(confirmMessage).then(() => {
                // 构建审批参数
                const reqForm = {
                    letterList: res.data.map(v => ({ id: v.id, passOrNo: 0 }))
                };
                
                // 调用审批接口
                return getAuitApi(reqForm);
            });
        } else {
            proxy.$modal.msgWarning('当前函件没有可审批的数据！');
            return Promise.reject('no data');
        }
    }).then(res => {
        if (res && res.code == 200) {
            proxy.$modal.msgSuccess('操作成功！');
            getList();
        }
    }).catch((error) => {
        if (error !== 'no data' && error !== 'cancel') {
            // 优先显示接口返回的错误信息
            const errorMsg = error?.msg || error?.message || "操作失败，请重试";
            proxy.$modal.msgWarning(errorMsg);
            console.error('批量通过失败:', error);
        }
    }).finally(() => {
        loading.value = false;
    });
}

// 批量不通过
function batchReject() {
    if (ids.value.length === 0) {
        proxy.$modal.msgWarning("请选择要操作的数据");
        return;
    }
    
    // 先调用 getAuitListApi 获取数据
    const queryParams = {
        letterIds: [],
        ids: ids.value
    };
    
    loading.value = true;
    getAuitListApi(queryParams).then(res => {
        if (res.data && res.data.length) {
            // 获取数据成功后，弹出确认框
            const confirmMessage = "是否不通过所选的发函申请？";
            
            return proxy.$modal.confirm(confirmMessage).then(() => {
                // 构建审批参数
                const reqForm = {
                    letterList: res.data.map(v => ({ id: v.id, passOrNo: 1 }))
                };
                
                // 调用审批接口
                return getAuitApi(reqForm);
            });
        } else {
            proxy.$modal.msgWarning('当前函件没有可审批的数据！');
            return Promise.reject('no data');
        }
    }).then(res => {
        if (res && res.code == 200) {
            proxy.$modal.msgSuccess('操作成功！');
            getList();
        }
    }).catch((error) => {
        if (error !== 'no data' && error !== 'cancel') {
            // 优先显示接口返回的错误信息
            const errorMsg = error?.msg || error?.message || "操作失败，请重试";
            proxy.$modal.msgWarning(errorMsg);
            console.error('批量不通过失败:', error);
        }
    }).finally(() => {
        loading.value = false;
    });
}

// 批量下载函件
function batchDownload() {
    if (ids.value.length === 0) {
        proxy.$modal.msgWarning("请选择要下载的数据");
        return;
    }
    
    const params = {
        ids: ids.value,
        letterIds: []
    };
    
    proxy.downloadforjson('/caseManage/letter/batchDownloadLetters', params, '').then(async (res) => {
        const resText = await res.text();
        const rspObj = JSON.parse(resText);
        const fileName = rspObj.data;
        proxy.$modal.confirm(`此导出操作已成功提交,请前往导出日志查看导出结果!任务文件名称:${fileName}`, '提示', {
            confirmButtonText: '确定',
            showCancelButton: false,
            type: 'success'
        });
    }).catch((error) => {
        console.error('批量下载失败:', error);
    });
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

/* 操作按钮区域样式 */
.handle-div {
    display: flex;
}

.handle-div div {
    flex: 1;
}

.handle-div .right {
    text-align: right;
}
</style>
