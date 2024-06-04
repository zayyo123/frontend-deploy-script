<template>
    <div class="app-container">
        <el-form :model="queryParams" ref="formRef" label-width="90px" inline>
            <el-form-item prop="taskNames" label="任务名称">
                <el-select style="width: 240px;" v-model="queryParams.taskNames" multiple collapse-tags
                    collapse-tags-tooltip filterable clearable placeholder="请选择任务名称">
                    <el-option v-for="(item, index) in taskNameOption" :key="index" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item prop="speechTemplateNames" label="话术模板">
                <el-select style="width: 240px;" v-model="queryParams.speechTemplateNames" multiple collapse-tags
                    collapse-tags-tooltip filterable clearable placeholder="请选择话术模板">
                    <el-option v-for="(item, index) in speechTemOption" :key="index" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item prop="createTime" label="创建时间">
                <el-date-picker style="width: 240px;" v-model="queryParams.createTime" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item prop="status" label="任务状态">
                <el-select style="width: 240px;" v-model="queryParams.status" multiple collapse-tags
                    collapse-tags-tooltip filterable clearable placeholder="请选择任务状态">
                    <el-option v-for="(item, index) in stutasOption" :key="index" :label="item.info"
                        :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item label="接通率">
                <div class="range-area" style="width: 240px;">
                    <el-input onkeyup="value=value.replace(/[^\d]/g, '')" oninput="value=value.replace(/[^\d]/g, '')"
                        v-model="queryParams.callCompletingRate1" :loading="loading" />
                    <span>-</span>
                    <el-input onkeyup="value=value.replace(/[^\d]/g, '')" oninput="value=value.replace(/[^\d]/g, '')"
                        v-model="queryParams.callCompletingRate2" :loading="loading" />
                </div>
            </el-form-item>
            <el-form-item class="pl20">
                <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
                <el-button :loading="loading" type="primary" icon="Search"
                    @click="antiShake(handleQuery)">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area mb20">
            <el-button v-if="checkPermi(['agingManage:AlVoiceTask:execute'])" :disabled="selectedArr.length == 0"
                :loading="loading" type="primary" @click="handleTask('执行')">执行</el-button>
            <el-button v-if="checkPermi(['agingManage:AlVoiceTask:pause'])" :disabled="selectedArr.length == 0"
                :loading="loading" type="primary" @click="handleTask('暂停')">暂停</el-button>
            <el-button v-if="checkPermi(['agingManage:AlVoiceTask:repeal'])" :disabled="selectedArr.length == 0"
                :loading="loading" type="primary" @click="handleTask('撤销')">撤销</el-button>
        </div>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column align="center" prop="id" label="ID" width="100px" />
                <el-table-column align="center" prop="taskName" label="任务名称" width="100px" show-overflow-tooltip />
                <el-table-column align="center" prop="speechTemplateName" label="话术模板名称" show-overflow-tooltip />
                <el-table-column align="center" prop="callNum" label="呼叫数量" width="86px" />
                <el-table-column align="center" prop="robotNum" label="机器人数量" width="100px" />
                <el-table-column align="center" prop="createTime" label="创建时间" width="160px" />
                <el-table-column align="center" prop="status" label="任务状态" width="90px"
                    :formatter="row => statusFor(row.status)" />
                <el-table-column align="center" label="任务完成进度">
                    <template #default="{ row }">
                        <el-progress :percentage="row.callCompletingRate || 0" />
                    </template>
                </el-table-column>
                <el-table-column align="center" prop="callCompletingRate" label="接通率" width="80px" />
                <el-table-column align="center" prop="remark" label="备注">
                    <template #default="{ row }">
                        <Tooltip :content="row.remark" length="10" />
                    </template>
                </el-table-column>
                <el-table-column label="任务结果" width="86px">
                    <template #default="{ row }">
                        <el-button type="text" :loading="loading" @click="checkResult(row)"
                            v-if="checkPermi(['agingManage:AlVoiceTask:check'])">
                            查看结果
                        </el-button>
                    </template>
                </el-table-column>
                <el-table-column width="180px" fixed="right" label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button type="text" :loading="loading" @click="handleTask('执行', row)"
                                v-if="checkPermi(['agingManage:AlVoiceTask:execute'])"
                                :disabled="row.status != 1">执行</el-button>
                            <el-button type="text" :loading="loading" @click="handleTask('暂停', row)"
                                v-if="checkPermi(['agingManage:AlVoiceTask:pause'])"
                                :disabled="row.status != 0">暂停</el-button>
                            <el-button type="text" :loading="loading" @click="handleTask('撤销', row)"
                                v-if="checkPermi(['agingManage:AlVoiceTask:repeal'])"
                                :disabled="row.status != 1">撤销</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
    </div>
</template>
<script setup name="AlVoiceTask">
import { checkPermi } from "@/utils/permission";
import { aiTaskList, updateAiTask } from "@/api/agingManage/AlVoiceTask";
import { getTaskNameOption, getTemplateOption } from "@/api/options";
const rangFields = ["createTime"]; //范围字段
const router = useRouter()
const { proxy } = getCurrentInstance()
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
    },
    dataList: [{ id: 1 }],
    total: 0,
    loading: false,
})
const selectedArr = ref([])
const options = reactive({
    taskNameOption: [],
    speechTemOption: [],
    stutasOption: [
        { code: 0, info: '进行中' }, { code: 1, info: '已暂停' }, { code: 2, info: '已撤销' }, { code: 3, info: '失败' }, { code: 4, info: '已完成' }
    ],
})
const { taskNameOption, speechTemOption, stutasOption } = toRefs(options)
const { queryParams, dataList, total, loading } = toRefs(data)
getList()
function getList() {
    loading.value = true
    const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)))
    for (const key in reqForm) {
        if (Object.hasOwnProperty.call(reqForm, key)) {
            if (Array.isArray(reqForm[key])) {
                reqForm[key] = String(reqForm[key])
            }
        }
    }
    console.log(1111111111,reqForm);
    aiTaskList(reqForm).then(res => {
        dataList.value = res.rows
        total.value = res.total
    }).finally(() => loading.value = false)
}

// 查询
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}
// 重置
function resetQuery() {
    proxy.resetForm('formRef')
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
    }
    getList()
}


function handleTask(type, row) {
    const taskType = {
        '执行': { reqApi: updateAiTask, title: '提醒', content: '执行后将会进行语音通知', reqForm: { status: 0 } },
        '暂停': { reqApi: updateAiTask, title: '提醒', content: '暂停后将会停止语音通知任务', reqForm: { status: 1 } },
        '撤销': { reqApi: updateAiTask, title: '提醒', content: '撤销后不可恢复，请谨慎操作', reqForm: { status: 2 } },
    }
    const { reqApi, reqForm, title, content } = taskType[type]
    reqForm.ids = row ? [row.id] : selectedArr.value.map(item => item.id)
    const tipMsg = `<div class="modal-msg"><div class="title">是否确认${type}该任务？</div><div class="content">${content}</div></div>`
    proxy.$modal.confirm(tipMsg, title).then(() => {
        if (reqApi) {
            loading.value = true
            reqApi(reqForm).then((res) => {
                if (res.code == 200) {
                    proxy.$modal.msgSuccess('操作成功！')
                    getList()
                }

            }).finally(() => loading.value = false);
        }
    })
}

// 列表数据选择
function handleSelectionChange(selection) {
    selectedArr.value = selection
}

// 查看结果
function checkResult(row) {
    const path = '/agingManage/AlVoiceTaskDetails'
    const query = { id: row.id }
    router.push({ path, query })
}

function statusFor(val) {
    const statusObj = { 0: '进行中', 1: '已暂停', 2: '已撤销', 3: '失败', 4: '已完成' }
    return statusObj[val]
}
getOptions()
function getOptions() {
    getTaskNameOption().then(res => {
        taskNameOption.value = res.data
    })
    getTemplateOption().then(res => {
        speechTemOption.value = res.data
    })
}

</script>
<style lang="scss">
.modal-msg {
    .title {
        font-size: 16px;
        font-weight: bold;
    }

    .content {
        font-size: 14px;
        color: #999;
    }
}
</style>