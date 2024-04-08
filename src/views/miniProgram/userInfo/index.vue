<template>
    <div class="app-container">
        <el-form inline :model="queryParams" label-width="96px" ref="queryRef">
            <el-form-item label="借款人" prop="borrowerName">
                <el-input v-model="queryParams.borrowerName" placeholder="请输入借款人" style="width:240px" />
            </el-form-item>
            <el-form-item label="最近登陆时间" prop="lastLoginTime">
                <el-date-picker v-model="queryParams.lastLoginTime" value-format="YYYY-MM-DD" type="daterange"
                    style="width:240px" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期"></el-date-picker>
            </el-form-item>
            <el-form-item label="初次登陆时间" prop="fristLoginTime">
                <el-date-picker v-model="queryParams.fristLoginTime" value-format="YYYY-MM-DD" type="daterange"
                    style="width:240px" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期"></el-date-picker>
            </el-form-item>
            <el-form-item>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
                <el-button @click="antiShake(handleQuery)" type="primary">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area mb10">
            <el-button type="primary" v-if="checkPermi(['miniProgram:userInfo:download'])" :disabled="ids.length == 0"
                @click="handleDownload">导出</el-button>
        </div>
        <div class="this-page-selected">
            <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :disabled="dataList.length === 0">
                <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
                    :indeterminate="item.indeterminate" />
            </el-checkbox-group>
        </div>
        <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
            <el-table-column align="center" label="序号" prop="userId" />
            <el-table-column align="center" label="借款人" prop="borrowerName" />
            <el-table-column align="center" label="证件号码" prop="idNumber" />
            <el-table-column align="center" label="手机号码" prop="phoneNumber" />
            <el-table-column align="center" label="初次登陆时间" prop="fristLoginTime" />
            <el-table-column align="center" label="最近登陆时间" prop="lastLoginTime" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>
<script setup name="onlineService">
import { checkPermi } from "@/utils/permission";
import { userInfoList } from '@/api/miniProgram/userInfo';

const router = useRouter();
const { proxy } = getCurrentInstance();
const rangfiles = ["lastLoginTime", "fristLoginTime"];
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        borrowerName: undefined,
        lastLoginTime: undefined,
        fristLoginTime: undefined,
        allQuery: false
    }
})
const checkedType = ref([]);
const checkStatus = ref([
    { label: "本页选中", is_settle: "1", indeterminate: false },
    { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const { queryParams } = toRefs(data)
const dataList = ref([])
const ids = ref([])
const selectedArr = ref([])
const loading = ref(false)
const total = ref(0)

// 获取列表数据
getList()
function getList() {
    loading.value = true
    const reqForm = proxy.addFieldsRange(queryParams.value, rangfiles);
    userInfoList(reqForm).then(res => {
        dataList.value = res.rows
        total.value = res.total
    }).finally(() => loading.value = false)
}

// 导出
function handleDownload() {
    let reqForm = { userIds: ids.value }
    if (queryParams.value.allQuery) {
        reqForm = JSON.parse(JSON.stringify(queryParams.value))
        delete reqForm.pageNum
        delete reqForm.pageSize
    }
    proxy.downloadforjson('/caseManage/app-user-info/export', reqForm, `用户信息列表_${+new Date()}.xlsx`)
}

// 重置
function resetQuery() {
    proxy.resetForm('queryForm')
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
        borrowerName: undefined,
        lastLoginTime: undefined,
        fristLoginTime: undefined,
        allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
    }
    getList()
}
// 重置
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}
//全选类型
function checkedTypeChange(val) {
    checkedType.value.length > 1 && checkedType.value.shift(); //单选
    if (checkedType.value.length === 0) {
        //全不选
        proxy.$refs["multipleTableRef"].clearSelection();
        checkStatus.value[0].indeterminate = false;
    } else if (checkedType.value?.[0] == '搜索结果全选') {
        nextTick(() => {
            dataList.value.length > 0 &&
                dataList.value.map((item) => {
                    proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
                });
        })
    } else {
        dataList.value.length > 0 &&
            dataList.value.map((item) => {
                proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
            });
    }
    if (checkedType.value[0] == "搜索结果全选") {
        checkStatus.value[0].indeterminate = false;
        queryParams.value.allQuery = true;
    } else {
        queryParams.value.allQuery = false;
    }
}

//选择列表
function handleSelectionChange(selection) {
    selectedArr.value = selection;
    ids.value = selection.map(item => item.userId)
    if (checkedType.value[0] != "搜索结果全选") {
        if (selectedArr.value.length == dataList.value?.length) {
            checkedType.value[0] = "本页选中";
        } else {
            checkedType.value = [];
        }
    }
    checkStatus.value[0].indeterminate =
        selectedArr.value.length > 0 &&
        selectedArr.value.length < dataList.value.length;
}
//表格行能否选择
function checkSelectable() {
    return !queryParams.value.allQuery;
}

//表格选中
function selectTable() {
    return new Promise((reslove, reject) => {
        try {
            dataList.value.map((item, index) => {
                proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
            });
            reslove(true);
        } catch (error) {
            reject(error);
        }
    });
}

watch(() => dataList.value, (newval, preval) => {
    if (newval.length > 0) {
        //处理禁用表格复选框时无法选中的情况
        if (queryParams.value.allQuery) {
            queryParams.value.allQuery = false;
            nextTick(() => {
                selectTable()
                    .then((res) => { })
                    .finally(() => {
                        queryParams.value.allQuery = true;
                    });
            });
        } else {
            // proxy.$refs["multipleTableRef"].toggleAllSelection();
            nextTick(() => {
                dataList.value?.forEach((item, index) => {
                    if (ids.value?.includes(item.id)) {
                        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
                    }
                });
            })
        }
    }
});
</script>
<style lang="scss" scoped>
:deep(.el-table__header-wrapper .el-checkbox) {
    display: none;
}

.el-form--inline .el-form-item:nth-last-of-type(1) {
    margin-right: 0;
}
</style>
