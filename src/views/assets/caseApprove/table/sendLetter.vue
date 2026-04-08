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
                    <el-option v-for="(label, value) in examineStatusOptions" :key="value" :label="label" :value="value" />
                </el-select>
            </el-form-item>
            <el-form-item label="模板类型" prop="classifyLabel">
                <el-select v-model="queryParams.classifyLabel" placeholder="请选择模板类型" clearable filterable
                    multiple collapse-tags collapse-tags-tooltip style="width: 320px">
                    <el-option v-for="(item, index) in classifyLabelOptions" :key="index" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item label="创建时间" prop="createTime">
                <el-date-picker v-model="queryParams.createTime" style="width: 320px" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item label="所属机构" prop="tenantId">
                <el-select v-model="queryParams.tenantId" placeholder="请选择所属机构" clearable filterable
                    style="width: 320px">
                    <el-option v-for="item in orgOptions" :key="item.id" :label="item.cname" :value="item.id" />
                </el-select>
            </el-form-item>
            <el-form-item label="转让方" prop="ownerName">
                <el-select v-model="queryParams.ownerName" placeholder="请输入或选择转让方" clearable filterable
                    :reserve-keyword="false" style="width: 320px" @focus="getTransferorOptions">
                    <el-option v-for="item in transferorList" :key="item.info" :label="item.label" :value="item.info" />
                </el-select>
            </el-form-item>
            <el-form-item label="导入批次号" prop="batchNo">
                <el-select v-model="queryParams.batchNo" placeholder="请选择导入批次号" clearable filterable
                    :reserve-keyword="false" style="width: 320px">
                    <el-option v-for="item in batchNoOptions" :key="item.id" :label="item.batchNum" :value="item.batchNum" />
                </el-select>
            </el-form-item>
        </el-form>

        <div class="text-center">
            <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
            <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </div>
        <!-- 复选框选择区域 -->
        <!-- <el-row class="mb10 mt10 checkbox-hint-row">
            <div class="checkbox-hint-container">
                <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" class="checkbox-group">
                    <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
                        :indeterminate="item.indeterminate" :disabled="dataList.length === 0" />
                </el-checkbox-group>

                <el-tooltip effect="light" placement="bottom-start" class="hint-tooltip">
                    <div>
                        <svg-icon class="hint-item text-warning" icon-class="question" />
                    </div>
                    <template #content>
                        <div class="info-tip">
                            <el-icon class="info-tip-icon" :size="16">
                                <warning-filled />
                            </el-icon>
                            <div>
                                <p>本页选中：数据范围是当前结果页选中的数据；</p>
                                <p>搜索结果全选：数据范围是当前列表的所有数据或者是当前搜索结果的全部数据合集；</p>
                            </div>
                        </div>
                    </template>
                </el-tooltip>
            </div>
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row> -->
        
        <!-- 操作按钮区域 -->
        <div class="handle-div mt20 mb8">
            <div class="left">
                <el-button v-hasPermi="['assets:caseApprove:sendLetterPass']" plain :disabled="single" type="success" @click="batchPass">通过</el-button>
                <el-button v-hasPermi="['assets:caseApprove:sendLetterReject']" plain :disabled="single" type="danger" @click="batchReject">不通过</el-button>
            </div>
            <div class="right">
                <el-button v-hasPermi="['assets:caseApprove:batchDownload']" plain type="primary" @click="batchDownload">批量下载函件</el-button>
                <el-button v-hasPermi="['assets:caseApprove:export']" :disabled="!selectedIds.length" icon="Download" @click="exportData">导出</el-button>
            </div>
        </div>

        <!-- 工具栏区域 -->
        <div class="operation-revealing-area">
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" :tabTitle="tabTitle"></right-toolbar>
        </div>

        <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
            <el-table-column label="发函批次号" prop="batchNum" align="center" min-width="120" v-if="columns[0].visible" />
            <el-table-column label="审核状态" prop="proce" align="center" width="120" v-if="columns[1].visible">
                <template #default="{ row }">
                    <el-tag :type="getExamineStatusType(row.proce)">
                        {{ getExamineStatusText(row.proce) }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column label="模板类型" prop="classifyLabel" align="center" min-width="120"
                v-if="columns[2].visible" />
            <el-table-column label="模板名称" prop="templateName" align="center" min-width="120"
                v-if="columns[3].visible" />
            <el-table-column label="转让方" prop="ownerName" align="center" width="120" v-if="columns[4].visible" />
            <el-table-column label="导入批次号" prop="batchNo" align="center" width="120" v-if="columns[5].visible" />
            <el-table-column label="所属机构" prop="teamName" align="center" width="120" v-if="columns[6].visible" />
            <el-table-column label="发函人" prop="createBy" align="center" width="120" v-if="columns[7].visible" />
            <el-table-column label="创建时间" prop="createTime" align="center" width="160" v-if="columns[8].visible" />
            <el-table-column label="催收端处理时间" prop="disposeTime" align="center" width="160" v-if="columns[9].visible" />
            <el-table-column label="资产端处理时间" prop="assetTime" align="center" width="160" v-if="columns[10].visible" />
            <el-table-column label="签章系统处理时间" prop="lawyerTime" align="center" width="160" v-if="columns[11].visible" />
            <el-table-column label="函件量" prop="quantity" align="center" width="100" v-if="columns[12].visible">
                <template #default="{ row }">
                    <el-button @click="toQantity(row)" :disabled="!checkPermi(['assets:caseApprove:quantity'])"
                        type="text">{{ row.quantity }}</el-button>
                </template>
            </el-table-column>
            <el-table-column label="生成失败数" prop="generatedCount" align="center" width="100" v-if="columns[13].visible" />
            <el-table-column label="已签章数" prop="signedCount" align="center" width="100" v-if="columns[14].visible" />
            <el-table-column label="签章失败数" prop="signingFailureCount" align="center" width="100" v-if="columns[15].visible" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <SendLetterAuit ref="SendLetterAuitRef" />
    </div>
</template>

<script setup>
import { checkPermi } from "@/utils/permission";
import { getLetterListApi, getAuitListApi, getAuitApi, selectAllTeamApi, selectAllClassifyLabelApi } from "@/api/approval/sendLetter";
import SendLetterAuit from "../dialog/sendLetterAuit.vue";
import { getClassifyLabelApi, getManageAndBatchApi } from "@/api/options.js";
import { getOwners } from "@/api/assets/casemanage.js";
import { useExamineStatus } from "@/utils/optionData";
import {
  getHideConfig,
} from '@/api/rightBtn'
let tabTitle ='发函申请审批'
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
});
const route = useRoute()
const router = useRouter()
const rangFields = ["createTime"]; //范围字段
const emit = defineEmits();
const { proxy } = getCurrentInstance();
const allQuery = ref(false);
const multipleTableRef = ref();

const showSearch = ref(false);
const dataList = ref([]);
const selectedArr = ref([])
const classifyLabelOptions = ref([])
const orgOptions = ref([]) // 所属机构选项
const transferorList = ref([]) // 转让方选项
const batchNoOptions = ref([]) // 导入批次号选项
const total = ref(0);
const loading = ref(false);

// 使用审核状态管理 Composable
const {
    examineStatusOptions,
    getExamineStatusText,
    getExamineStatusType,
    fetchExamineStatusConfig
} = useExamineStatus();

// 复选框选择相关状态
// const checkedType = ref([]);
// const checkStatus = ref([
//     { label: "本页选中", is_settle: "1", indeterminate: false },
//     { label: "搜索结果全选", is_settle: "2", indeterminate: false },
// ]);
const selectedIds = ref([]); // 列表选中id集合
const single = ref(true); // 是否可操作
// const isUpdatingSelection = ref(false); // 标志位：是否正在程序性更新选择状态

//列显示/隐藏
const columns = ref([
    { "key": 0, "label": "发函批次号", "visible": true },
    { "key": 1, "label": "审核状态", "visible": true },
    { "key": 2, "label": "模板类型", "visible": true },
    { "key": 3, "label": "模板名称", "visible": true },
    { "key": 4, "label": "转让方", "visible": true },
    { "key": 5, "label": "导入批次号", "visible": true },
    { "key": 6, "label": "所属机构", "visible": true },
    { "key": 7, "label": "发函人", "visible": true },
    { "key": 8, "label": "创建时间", "visible": true },
    { "key": 9, "label": "催收端处理时间", "visible": true },
    { "key": 10, "label": "资产端处理时间", "visible": true },
    { "key": 11, "label": "签章系统处理时间", "visible": true },
    { "key": 12, "label": "函件量", "visible": true },
    { "key": 13, "label": "生成失败数", "visible": true },
    { "key": 14, "label": "已签章数", "visible": true },
    { "key": 15, "label": "签章失败数", "visible": true }
]);

onMounted(() => {
  getHideConfig({tabTitle}).then((res)=>{
    columns.value = columns.value.map(item => {
        return {
          ...item,
          visible: !res.data.valueList.includes(item.label)
        };
      });
  })
});
//获取列表
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(queryParams.value, rangFields)
    if (queryParams.value.classifyLabel && Array.isArray(queryParams.value.classifyLabel) && queryParams.value.classifyLabel.length > 0) {
        reqForm.classifyLabel = queryParams.value.classifyLabel.join(',');
    }


    loading.value = true
    getLetterListApi(reqForm).then((res) => {
        total.value = res.total;
        dataList.value = res.rows;
        
        // 如果数据为空，清除选择状态
        if (res.rows.length === 0) {
            // checkedType.value = [];
            // queryParams.value.allQuery = false;
            selectedIds.value = [];
            selectedArr.value = [];
            single.value = true;
        }
    }).finally(() => loading.value = false);
}

//搜索
function handleQuery() {
    selectedIds.value = [];
    selectedArr.value = [];
    // checkedType.value = []; // 清除复选框选中状态
    queryParams.value.pageNum = 1;
    // queryParams.value.allQuery = false; // 清除搜索结果全选状态
    single.value = true; // 重置操作按钮状态
    getList();
}

//重置
function resetQuery() {
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
        ownerName: undefined,
        batchNo: undefined,
        tenantId: undefined,
        classifyLabel: undefined,
        // allQuery: false, // 重置时应该清除搜索结果全选状态
    }
    selectedIds.value = [];
    selectedArr.value = [];
    // checkedType.value = []; // 重置时清除复选框选中状态
    single.value = true; // 重置操作按钮状态
    handleQuery();
}

//选择列表
function handleSelectionChange(selection) {
    selectedArr.value = selection;
    selectedIds.value = selection.map(item => item.id);
    
    // 根据实际选中的数量判断是否可操作
    single.value = !(selectedIds.value?.length > 0);
    
    // // 在搜索结果全选模式下，即使有选中项也要考虑整体状态
    // if (checkedType.value[0] === "搜索结果全选") {
    //     // 搜索结果全选模式：只要选中了复选框，就认为有数据可操作
    //     single.value = false;
    // } else {
    //     // 普通模式：根据实际选中的数量判断
    //     single.value = !(selectedIds.value?.length > 0);
    // }
    
    // // 在非"搜索结果全选"模式下自动更新复选框状态
    // if (checkedType.value[0] != "搜索结果全选") {
    //     // 计算当前页可选择的行数
    //     const selectableRows = dataList.value;
    //     const selectableCount = selectableRows.length;
        
    //     if (selectedArr.value.length === selectableCount && selectableCount > 0) {
    //         // 如果选中了所有可选择的行，设置为"本页选中"
    //         if (!isUpdatingSelection.value) {
    //             checkedType.value = ["本页选中"];
    //         }
    //     } else if (selectedArr.value.length === 0) {
    //         // 如果没有选中任何行，清空复选框
    //         if (!isUpdatingSelection.value) {
    //             checkedType.value = [];
    //         }
    //     } else {
    //         // 部分选中的情况，清空复选框状态（但只在非程序性更新时）
    //         if (!isUpdatingSelection.value) {
    //             checkedType.value = [];
    //         }
    //     }
    // }
}
// 获取模板类型选项
getClassifyLabelFun()
function getClassifyLabelFun() {
    selectAllClassifyLabelApi().then(res => {
        classifyLabelOptions.value = res.data || [];
    })
}

// 获取所属机构选项
function getOrgOptions() {
    selectAllTeamApi().then(res => {
        orgOptions.value = res.data || [];
    });
}

// 获取转让方选项
function getTransferorOptions() {
    getOwners().then((res) => {
        transferorList.value = res.data;
    });
}

// 获取导入批次号选项
function getBatchNoOptions() {
    if (batchNoOptions.value.length === 0) {
        getManageAndBatchApi().then((res) => {
            batchNoOptions.value = res.data || [];
        });
    }
}

// 初始化下拉选项
getOrgOptions()
getTransferorOptions()
getBatchNoOptions()

//全选类型变化处理
// function checkedTypeChange(val) {
//     // 保持单选：如果选择了多个，保留最后选择的
//     if (checkedType.value.length > 1) {
//         const lastSelected = checkedType.value[checkedType.value.length - 1];
//         checkedType.value = [lastSelected];
//     }
    
//     if (checkedType.value.length === 0) {
//         //全不选
//         isUpdatingSelection.value = true;
//         multipleTableRef.value.clearSelection();
//         checkStatus.value[0].indeterminate = false;
//         queryParams.value.allQuery = false;
//         isUpdatingSelection.value = false;
//     } else {
//         // 根据选择类型执行相应操作
//         const selectedType = checkedType.value[0];
        
//         if (selectedType === "搜索结果全选") {
//             // 搜索结果全选：设置allQuery标志，但保持视觉反馈
//             queryParams.value.allQuery = true;
//             checkStatus.value[0].indeterminate = false;
//             // 不清除选择，而是全选当前页以提供视觉反馈
//             if (dataList.value.length > 0) {
//                 isUpdatingSelection.value = true;
//                 dataList.value.forEach((item) => {
//                     multipleTableRef.value.toggleRowSelection(item, true);
//                 });
//                 isUpdatingSelection.value = false;
//             }
//         } else if (selectedType === "本页选中") {
//             // 本页选中：选中当前页面所有可选择的行
//             queryParams.value.allQuery = false;
//             if (dataList.value.length > 0) {
//                 isUpdatingSelection.value = true;
//                 dataList.value.forEach((item) => {
//                     multipleTableRef.value.toggleRowSelection(item, true);
//                 });
//                 isUpdatingSelection.value = false;
//             }
//         }
//     }
// }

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
// 批量通过
function batchPass() {
    if (selectedIds.value.length === 0) {
        proxy.$modal.msgWarning("请选择要操作的数据");
        return;
    }
    
    // 先调用 getAuitListApi 获取数据
    const queryParams = {
        letterIds: selectedIds.value,
        ids: []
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
    if (selectedIds.value.length === 0) {
        proxy.$modal.msgWarning("请选择要操作的数据");
        return;
    }
    
    // 先调用 getAuitListApi 获取数据
    const queryParams = {
        letterIds: selectedIds.value,
        ids: []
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
    // 检查是否有选中数据
    if (selectedIds.value.length === 0) {
        proxy.$modal.msgWarning("请选择要下载的数据");
        return;
    }
    
    const params = {
        ids:[],
        letterIds: selectedIds.value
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

// 导出功能
function exportData() {
    // 检查是否有选中数据
    if (selectedIds.value.length === 0) {
        proxy.$modal.msgWarning("用户未勾选");
        return;
    }

    const params = {
        ids: selectedIds.value
    };
    
    // 生成文件名
    const fileName = `发函数据导出_${+new Date()}.xlsx`;
    
    // 调用导出接口
    proxy.downloadforjson('/sign/letter/message/existingLetter', params, fileName).then(() => {
        proxy.$modal.confirm('导出操作成功!', '提示', {
            confirmButtonText: '确定',
            showCancelButton: false,
            type: 'success'
        });
    }).catch((error) => {
        console.error('导出失败:', error);
    });
}

// 工具函数：转换查询参数（类似index.vue中的transformApplyMonth）
function transformQueryParams(params) {
    const result = { ...params };
    
    // 处理时间范围字段
    const rangFields = ["createTime"];
    rangFields.forEach(field => {
        if (params[field] && Array.isArray(params[field]) && params[field].length === 2) {
            result[`${field}1`] = params[field][0];
            result[`${field}2`] = params[field][1];
            delete result[field];
        } else {
            delete result[field];
        }
    });
    
    // 处理多选下拉框字段
    if (params.classifyLabel && Array.isArray(params.classifyLabel) && params.classifyLabel.length > 0) {
        result.classifyLabel = params.classifyLabel.join(',');
    } else {
        delete result.classifyLabel;
    }
    
    // 处理转让方数据（单选时直接使用）
    // ownerName 字段后端直接接收即可，不需要特殊处理
    
    // 删除其他可能的空值字段
    Object.keys(result).forEach(key => {
        const value = result[key];
        if (value === null || value === undefined || value === '' || 
            (Array.isArray(value) && value.length === 0)) {
            delete result[key];
        }
    });
    
    return result;
}

// 初始化时获取审核状态配置
fetchExamineStatusConfig()

// 跳转详情
function toDetails(row) {
    const path = `/assets/caseManage-details/caseDetails/${row.caseId}`
    router.push({ path })
}

</script>

<style lang="scss" scoped>
.form-content {
  overflow: hidden;
}

.form-h50 {
  height: 50px;
}

/* 复选框和提示图标对齐 */
/* .checkbox-hint-row {
  height: 32px;
}

.checkbox-hint-container {
  display: flex;
  align-items: center;
  height: 100%;
  width: 100%;
}

.checkbox-group {
  display: flex;
  align-items: center;
}

.hint-tooltip {
  margin-left: 12px;
}

:deep(.checkbox-group .el-checkbox) {
  margin-right: 20px;
  display: flex;
  align-items: center;
  height: 32px;
}

:deep(.checkbox-group .el-checkbox__label) {
  line-height: 32px;
}

:deep(.hint-tooltip .el-tooltip__trigger) {
  display: flex;
  align-items: center;
  height: 32px;
} */

.hint-item {
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.info-tip {
  border: unset;
}



/* 操作按钮区域样式 */
.handle-div {
  display: flex;

  div {
    flex: 1;
  }

  .right {
    text-align: right;
  }
}

/* 工具栏区域样式 */
.operation-revealing-area {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
}
</style>
