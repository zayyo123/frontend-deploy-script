<template>
    <div class="app-container">
        <el-form :model="queryParams" ref="formRef" label-width="90px" inline>
            <el-form-item prop="taskName" label="任务名称">
                <el-select style="width: 240px;" multiple collapse-tags collapse-tags-tooltip filterable clearable
                    placeholder="请选择任务名称">
                    <el-option v-for="(item, index) in taskNameOption" :key="index" :label="item.info"
                        :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item prop="speechTemplate" label="话术模板">
                <el-select style="width: 240px;" multiple collapse-tags collapse-tags-tooltip filterable clearable
                    placeholder="请选择话术模板">
                    <el-option v-for="(item, index) in speechTemOption" :key="index" :label="item.info"
                        :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item prop="createTime" label="创建时间">
                <el-date-picker style="width: 240px;" v-model="queryParams.createTime" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item prop="taskStutas" label="任务状态">
                <el-select style="width: 240px;" multiple collapse-tags collapse-tags-tooltip filterable clearable
                    placeholder="请选择任务状态">
                    <el-option v-for="(item, index) in stutasOption" :key="index" :label="item.info"
                        :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item prop="" label="接通率">
                <div class="range-area" style="width: 240px;">
                    <el-input :loading="loading" />
                    <span>-</span>
                    <el-input :loading="loading" />
                </div>
            </el-form-item>
            <el-form-item class="pl20">
                <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
                <el-button :loading="loading" type="primary" icon="Search"
                    @click="antiShake(handleQuery)">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area mb20">
            <el-button v-if="checkPermi(['agingManage:AlVoiceTask:execute'])" :loading="loading" type="primary"
                @click="handleTask('执行')">执行</el-button>
            <el-button v-if="checkPermi(['agingManage:AlVoiceTask:pause'])" :loading="loading" type="primary"
                @click="handleTask('暂停')">暂停</el-button>
            <el-button v-if="checkPermi(['agingManage:AlVoiceTask:repeal'])" :loading="loading" type="primary"
                @click="handleTask('撤销')">撤销</el-button>
        </div>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="id" label="ID" />
                <el-table-column prop="" label="任务名称" />
                <el-table-column prop="" label="话术模板名称" />
                <el-table-column prop="" label="呼叫数量" />
                <el-table-column prop="" label="机器人数量" />
                <el-table-column prop="" label="创建时间" />
                <el-table-column prop="" label="任务状态" />
                <el-table-column prop="" label="任务完成进度">
                    <template #default="{ row }">
                        <el-progress :percentage="50" />
                    </template>
                </el-table-column>
                <el-table-column prop="" label="接通率" />
                <el-table-column prop="" label="备注" />
                <el-table-column prop="" label="任务结果">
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
                                v-if="checkPermi(['agingManage:AlVoiceTask:execute'])">执行</el-button>
                            <el-button type="text" :loading="loading" @click="handleTask('暂停', row)"
                                v-if="checkPermi(['agingManage:AlVoiceTask:pause'])">暂停</el-button>
                            <el-button type="text" :loading="loading" @click="handleTask('撤销', row)"
                                v-if="checkPermi(['agingManage:AlVoiceTask:repeal'])">撤销</el-button>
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
const options = reactive({
    taskNameOption: [],
    speechTemOption: [],
    stutasOption: [],
})
const { taskNameOption, speechTemOption, stutasOption } = toRefs(options)
const { queryParams, dataList, total, loading } = toRefs(data)
getList()
function getList() {

}

// 查询
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}
// 重置
function resetQuery() {
    proxy.resetForm('formRef')
    getList()
}


function handleTask(type, row) {
    const taskType = {
        '执行': { reqApi: '', title: '提醒', content: '执行后将会进行语音通知', reqForm: {} },
        '暂停': { reqApi: '', title: '提醒', content: '暂停后将会停止语音通知任务', reqForm: {} },
        '撤销': { reqApi: '', title: '提醒', content: '撤销后不可恢复，请谨慎操作', reqForm: {} },
    }
    const { reqApi, reqForm, title, content } = taskType[type]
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
function handleSelectionChange() { }

// 查看结果
function checkResult(row) {
    const path = '/agingManage/AlVoiceTaskDetails'
    const query = {}
    router.push({ path, query })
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