<template>
    <el-dialog :title="title" v-model="open" width="600px" :before-close="cancel" append-to-body>
        <el-form :model="form" label-width="120px" ref="formRef">
            <el-form-item label="日期" prop="date">
                <el-date-picker v-model="form.date" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
                    start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item prop="packageNameList" label="资产包名称">
                <el-select v-model="form.packageNameList" clearable multiple collapse-tags placeholder="请输入或选择资产包名称"
                    filterable>
                    <el-option v-for="item in backOption" :key="item.packageName" :label="item.packageName"
                        :value="item.packageName" />
                </el-select>
            </el-form-item>
            <el-form-item v-if="!reportNameList" prop="reportList" label="报表名称">
                <el-select v-model="form.reportNameList" placeholder="请选择报表名称" filterable clearable collapse-tags
                    collapse-tags-tooltip multiple>
                    <el-option v-for="item in reportOption" :key="item" :label="item.info" :value="item.info" />
                </el-select>
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="cancel">取消</el-button>
            <el-button @click="submit" type="primary">导出</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { getManageAndBatchApi } from '@/api/options';
const { proxy } = getCurrentInstance()
const route = useRoute()
const router = useRouter()
const form = ref({})
const backOption = ref([])
const reportNameList = ref(null)
const open = ref(false)
const title = ref('导出')
const reportOption = ref([
    { code: '批次回收率情况', info: '批次回收率情况' },
    { code: '委案情况报表', info: '委案情况报表' },
    { code: '项目经营表', info: '项目经营表' },
    { code: '投资人收益表', info: '投资人收益表' },
    { code: '处置回款额', info: '处置回款额' },
    { code: '各处置方式回收数据', info: '各处置方式回收数据' },
    { code: 'AMC相关费用', info: 'AMC相关费用' },
    { code: '处置费用', info: '处置费用' },
])
function submit() {
    const reqForm = reportNameList.value ? { ...form.value, reportNameList: reportNameList.value } : form.value
    if (reqForm.reportNameList.length == 0) {
        proxy.$modal.msgWarning('请选择报表名称！')
        return false
    }
    const downloadFileName = title.value == '全局导出' ? '投资报表' : reportNameList.value[0]
    reqForm.downloadFileName = `${downloadFileName}-${getCurTime()}`
    sessionStorage.setItem('reportPreview', JSON.stringify(reqForm))
    router.push({ path: '/investorReport/reportPreview', query: { path: route.path } })
    open.value = false
}
function openDialog(data) {
    title.value = data.title
    reportNameList.value = data.reportName ? [data.reportName] : null
    open.value = true
}
function cancel() {
    open.value = false
    form.value = {}
}

//获取资产包
function getPackList() {
    getManageAndBatchApi().then((res) => {
        backOption.value = res.data;
    });
}
getPackList();
function getCurTime() {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${year}-${month}`
}
defineExpose({ openDialog })
</script>

<style lang="scss" scoped></style>