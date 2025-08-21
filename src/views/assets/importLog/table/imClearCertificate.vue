<template>
    <div>
        <el-form class="form-content mt20" :model="queryParams" ref="queryRef" :inline="true">
            <el-form-item label="导入时间" style="width: 308px">
                <el-date-picker v-model="queryParams.importTime" value-format="YYYY-MM-DD" type="daterange"
                    range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item label="压缩包名称" prop="fileName">
                <el-input v-model="queryParams.fileName" placeholder="请输入压缩包名称" />
            </el-form-item>
            <el-form-item label="导入状态" prop="importStart">
                <el-select v-model="queryParams.importStart" placeholder="请输入或选择" clearable filterable
                    :reserve-keyword="false" @focus="getAllStateList" style="width: 240px">
                    <el-option v-for="item in stateAllArr" :key="item.code" :label="item.info" :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
                <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
            </el-form-item>
        </el-form>

        <el-row class="mb8">
            <el-col :span="1.5">
                <div class="hint-flex" style="height: 32px">
                    <el-tooltip class="hint" effect="light" placement="bottom-start">
                        <div>
                            <svg-icon class="hint-item" icon-class="question" />
                        </div>
                        <template #content>
                            <div class="info-tip">
                                <el-icon class="info-tip-icon" :size="16"><warning-filled /></el-icon>
                                <div>
                                    <p>
                                        以文件形式导入的数据，在导入后进行导入进度跟踪（对导入的大量数据系统需要一定时间处理，如有问题请联系官方客服）
                                    </p>
                                </div>
                            </div>
                        </template>
                    </el-tooltip>
                </div>
            </el-col>
            <right-toolbar @queryTable="getList" :columns="columns" :types="[2, 3]"></right-toolbar>
        </el-row>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column label="ID" prop="id" key="id" width="120" align="center" v-if="columns[0].visible" />
            <el-table-column label="导入压缩包名称" prop="importTypeInfo" key="importTypeInfo" align="center"
                v-if="columns[1].visible" />
            <el-table-column label="导入类型" prop="importType" key="importType" align="center" v-if="columns[2].visible"
                :formatter="(row) => importTypeEnum[row.importType]" />
            <el-table-column label="成功数量" prop="successNumber" width="120" key="successNumber" align="center"
                v-if="columns[3].visible" />
            <el-table-column label="操作人" prop="operatorName" key="operatorName" align="center"
                v-if="columns[4].visible" />
            <el-table-column label="导入时间" prop="importTime" key="importTime" align="center" v-if="columns[5].visible" />
            <el-table-column label="导入状态" prop="importStart" width="120" key="importStart" align="center"
                v-if="columns[6].visible" :formatter="(row) => importStateEnum[row.importStart]" />
            <el-table-column label="描述及原因" width="180px">
                <template #default="{ row }">
                    <el-button type="text" v-hasPermi="['assets:importLog:imData:source']" v-if="row.sourceFileUrl"
                        @click="downSourceFile(row)">源文件下载</el-button>
                    <el-button
                        v-if="(row.importStart == 2 || row.importStart == 3) || (row.importStart == 4 && row.failFileUrl)"
                        type="text" v-hasPermi="['assets:importLog:imData:fail']"
                        @click="downFailFile(row.failFileUrl)">失败下载</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>

</template>

<script setup>
import { selectSettleFileLog, getAllState } from "@/api/assets/importLog";
import { getPackName } from "@/api/assets/asset/asset";
import { importTypeEnum, importStateEnum } from "@/utils/enum";
const route = useRoute();
const { proxy } = getCurrentInstance();
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
})
const total = ref(0)
const loading = ref(false)
const dataList = ref([])
const stateAllArr = ref([])
const backList = ref([])
const columns = ref([
    { key: 0, label: `ID`, visible: true },
    { key: 1, label: `导入批次/文件名称`, visible: true },
    { key: 2, label: `导入类型`, visible: true },
    { key: 3, label: `成功数量`, visible: true },
    { key: 4, label: `转让方`, visible: true },
    { key: 5, label: `产品类型`, visible: true },
    { key: 6, label: `操作人`, visible: true },
    { key: 7, label: `导入时间`, visible: true },
    { key: 8, label: `导入状态`, visible: true },
],)
//获取列表
function getList() {
    loading.value = true;
    const reqForm = proxy.addFieldsRange(queryParams.value, ["importTime"])
    selectSettleFileLog(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finally(() => loading.value = false);
}

//下载源文件
function downSourceFile(row) {
    if (row.sourceFileUrl) {
        JSON.parse(row.sourceFileUrl).forEach(v => {
            const arr = v.split('/')
            const fileName = arr[arr.length - 1]
            exportFile(v, fileName)
        })
    }
}
function exportFile(data, fileName) {
    // 地址不存在时，禁止操作
    if (!data) return;
    loading.value = true
    proxy.$modal.notify('正在下载中...')
    // 下载文件并保存到本地
    const callback = (data) => {
        // 创建a标签，使用 html5 download 属性下载，
        const link = document.createElement('a');
        // 创建url对象
        const objectUrl = window.URL.createObjectURL(new Blob([data]));
        link.style.display = 'none';
        link.href = objectUrl;
        // 自定义文件名称， fileName
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        // 适当释放url
        window.URL.revokeObjectURL(objectUrl);
    };
    // 把接口返回的url地址转换为 blob
    const xhr = new XMLHttpRequest();
    xhr.open('get', data, true);
    xhr.responseType = 'blob';
    xhr.onload = () => {
        // 返回文件流，进行下载处理
        callback(xhr.response);
        proxy.$modal.msgSuccess('操作成功！')
        loading.value = false
    };
    xhr.send(); // 不要忘记发送
};
//下载失败文件
function downFailFile(url) {
    if (!url || url == "") {
        proxy.$modal.msgWarning("失败文件不存在，请联系管理员～");
        return false;
    }
    window.open(url);
}

//搜索
function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
}
//重置
function resetQuery() {
    proxy.$refs["queryRef"].resetFields();
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
    };
    getList();
}
//获取资产包
function getPackList() {
    getPackName().then(res => {
        backList.value = res.data
    })
}
getPackList();
// 获取状态（导入资料）下拉
function getAllStateList(params) {
    getAllState().then(res => {
        stateAllArr.value = res.data
    })
}
getAllStateList()
onBeforeMount(() => {
    queryParams.value.importBatchNum = route.query.batch || undefined;
    getList();
});
</script>

<style scoped></style>