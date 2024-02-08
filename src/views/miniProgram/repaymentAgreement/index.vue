<template>
    <div class="app-container">
        <el-form inline :model="queryParams" label-width="100px" ref="queryRef">
            <el-form-item label="模板类型" prop="templateType">
                <el-select v-model="queryParams.templateType" style="width:280px" placeholder="请选择模板类型">
                    <el-option v-for="item in templateTypeOption" :key="item" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item label="模板名称" prop="templateName">
                <el-select v-model="queryParams.templateName" style="width:280px" placeholder="请选择模板名称">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item label="创建人" prop="createBy">
                <el-select v-model="queryParams.createBy" style="width:280px" placeholder="请选择创建人">
                    <el-option v-for="item in templateNameOption" :key="item" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
                <el-button @click="antiShake(handleQuery)" type="primary">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area mb20">
            <el-button type="primary" @click="handleUpdateTemplate()">创建模板</el-button>
        </div>
        <el-table :data="dataList" :loading="loading">
            <el-table-column align="center" label="编号" prop="id" />
            <el-table-column align="center" label="模板类型" prop="templateType" />
            <el-table-column align="center" label="模板名称" prop="templateName" />
            <el-table-column align="center" label="创建人" prop="createBy" />
            <el-table-column align="center" label="创建时间" prop="createTime" />
            <el-table-column align="center" label="状态" prop="stutas" />
            <el-table-column label="操作">
                <template #default="{ row }">
                    <div>
                        <el-button type="text" @click="handleUpdateTemplate(row)">编辑</el-button>
                        <el-button type="text" @click="handleUpdateStutas(row)">禁用</el-button>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>
<script setup name="onlineService">
import { repaymentAgreementList, selectTemplateTypeOption, selectTemplateNameOption } from '@/api/miniProgram/repaymentAgreement';

const router = useRouter();
const { proxy } = getCurrentInstance();
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
    }
})
const { queryParams } = toRefs(data)
const dataList = ref([])
const total = ref(0)
const templateTypeOption = ref([]) // 模板类型--下拉
const templateNameOption = ref([]) // 模板名称--下拉
const loading = ref(false)

// 获取列表数据
getList()
function getList() {
    // loading.value = true
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    // repaymentAgreementList(reqForm).then(res => {
    //     dataList.value = res.rows
    // }).finally(()=>loading.value = false)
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
    }
    getList()
}
// 重置
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}

// 模板信息更新
function handleUpdateTemplate(row) {

}
// 禁用、启用
function handleUpdateStutas(row) {

}

// 模板类型-下拉
getTemplateTypeOption()
function getTemplateTypeOption() {
    // selectTemplateTypeOption().then(res => {
    //     templateTypeOption.value = res.data
    // })

}
// 模板名称-下拉
getTemplateNameOption()
function getTemplateNameOption() {
    // selectTemplateNameOption().then(res => {
    //     templateNameOption.value = res.data
    // })
}

</script>