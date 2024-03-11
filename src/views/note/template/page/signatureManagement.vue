<template>
    <div class="signature-management">
        <div class="operation-area mb20">
            <el-button v-hasPermi="['note:template:addName']" type="primary" plain
                @click="addSignature(0)">添加短信签名</el-button>
        </div>
        <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
            <el-table-column label="短信签名名称" align="center" key="autographName" prop="autographName"
                :show-overflow-tooltip="true" />
            <el-table-column label="添加人" align="center" key="createdBy" prop="createdBy" :show-overflow-tooltip="true" />
            <el-table-column label="添加时间" align="center" key="createdTime" prop="createdTime" :width="180"
                :show-overflow-tooltip="true" />
            <el-table-column label="状态" align="center" key="isEnable" prop="isEnable" :width="180">
                <template #default="{ row }">
                    <div>
                        <el-switch v-model="row.isEnable" :active-value="0" :inactive-value="1"
                            @change="val => setStatus(val, row)" style="--el-switch-on-color: #13ce66;" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="180px">
                <template #default="{ row }">
                    <el-button type="primary" v-hasPermi="['note:signature:del']" link
                        @click="removeSignature(row)">删除</el-button>
                    <el-button type="primary" v-hasPermi="['note:signature:edit']" link
                        @click="addSignature(1, row)">编辑</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <!-- 签名模板 -->
        <addSignatureDialog @getList="getList" ref="addSignatureDialogRef" />
    </div>
</template>
<script setup>
import { getSelectAutograph, deleteAutograph, updateAutograph } from "@/api/note/template";
import addSignatureDialog from "../dialog/addSignature.vue";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance()
const loading = ref(false)
const total = ref(0)
const dataList = ref([])
//请求参数
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
    },
});
const { queryParams } = toRefs(data);

//查询列表
function getList() {
    loading.value = false;
    getSelectAutograph(queryParams.value)
        .then((res) => {
            loading.value = false;
            dataList.value = res.rows.map(item => {
                item.isEnable = item.isEnable == undefined ? 0 : item.isEnable
                return item
            });
            total.value = res.total;
        })
        .catch(() => {
            loading.value = false;
        });
}
getList()

//添加模板
function addSignature(type, row) {
    let req = type == 1 ? JSON.parse(JSON.stringify(row)) : undefined;
    proxy.$refs["addSignatureDialogRef"].opendialog(type, req);
}


//删除签名
function removeSignature(row) {
    let req = {
        id: row.id,
    };
    proxy.$modal
        .confirm("删除后相关信息将无法恢复，是否确定删除?")
        .then(function () {
            loading.value = true;
            return deleteAutograph(req);
        })
        .then(() => {
            getList();
            proxy.$modal.msgSuccess("操作成功！");
        })
        .catch((err) => { loading.value = false; })
}

// 设置状态
function setStatus(val, row) {
    const content = val == 1 ? `是否禁用${row.autographName}？` : `是否启用${row.autographName}？`
    proxy.$modal.confirm(content).then(() => {
        loading.value = true
        if (loading.value) {
            updateAutograph(row).then((res) => {
                if (res.code == 200) {
                    proxy.$modal.msgSuccess('操作成功')
                    return false
                }
            }).finally(() => {
                getList()
                loading.value = false
            })
        }
    }).catch(() => {
        getList()
    })
}
</script>