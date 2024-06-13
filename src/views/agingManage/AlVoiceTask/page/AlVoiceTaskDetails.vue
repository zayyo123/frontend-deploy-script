<template>
    <div class="app-container">
        <Describe :title="form.taskName" :form="form" :list="formList" :fontSize="14" :labelWidth="100" color="#999">
            <template #aiVoiceTimes="{ fieldInfo }">
                <div class="describe-value-call-time">
                    <div class="describe-value" v-for="(item, index) in fieldInfo" :key="index">
                        {{ `${item.callStartTime} - ${item.callEndTime}${(fieldInfo.length - 1 > index) ? ' 和 ' : ' '}`
                        }}
                    </div>
                </div>
            </template>
            <template #remark="{ fieldInfo }">
                <span class="describe-value">
                    <Tooltip :content="fieldInfo" length="25" width="400" />
                </span>
            </template>
            <template #taskDate>
                <span class="describe-value">
                    {{ `${form.taskStartDate}至${form.taskEndDate}` }}
                </span>
            </template>
            <template #taskTime>
                <span class="describe-value">
                    {{ executionTimeEnum[form.taskTime] }}
                </span>
            </template>
        </Describe>
        <div class="center-info mt10 mb20">
            <div class="center-info-left">
                <div class="center-info-img">
                    <img src="@/assets/images/setting.png" alt="">
                    <div class="center-info-msg">进行中</div>
                </div>
                <div class="center-info-data">
                    <span class="info-data-label">接通率</span>
                    <span class="info-data-value">75%</span>
                </div>
            </div>
            <div class="center-info-right">
                <div class="progress-info">
                    <span>呼叫进度</span>
                    <el-progress :percentage="80" />
                </div>
                <Describe style="width:50%;" :form="form" labelAlign="center" :list="callList" :fontSize="14"
                    color="#999" itemDirection="column" />
            </div>
        </div>
        <div class="data-list">
            <div class="data-list-title">
                <div class="left">数据列表</div>
                <div class="right">
                    <el-button :loading="loading" :disabled="selectedArr.length == 0" @click="handleDownload()">
                        批量导出
                    </el-button>
                </div>
            </div>
            <el-radio-group>
                <el-radio-group v-model="queryParams.callStatus" @change="handleChangeTab" size="large">
                    <el-radio-button label="" value="">全部</el-radio-button>
                    <el-radio-button label="0" value="0">已接通</el-radio-button>
                    <el-radio-button label="1" value="1">未接通</el-radio-button>
                </el-radio-group>
            </el-radio-group>
            <el-table class="mt20" :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="calledNumber" label="被叫号码" />
                <el-table-column prop="callTime" label="通话时间" />
                <el-table-column prop="callingNumber" label="主叫号码" />
                <el-table-column prop="callStatus" label="通话状态" :formatter="(row) => statusFor(row.callStatus, 0)" />
                <el-table-column prop="callDurationStr" label="通话时长" />
                <el-table-column label="短信发送状态">
                    <template #default="{ row }">
                        <div>
                            <el-tooltip v-if="row.sendStatus == 1" :content="row.failCause" placement="top-start">
                                <el-button :loading="loading" type="text">{{ statusFor(row.sendStatus, 1) }}</el-button>
                            </el-tooltip>
                            <span v-if="row.sendStatus != 1">{{ statusFor(row.sendStatus, 1) }}</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="replyContent" label="回复内容">
                    <template #default="{ row }">
                        <el-popover placement="bottom" v-if="row.aiVoiceReplyList" :width="400" trigger="click">
                            <template #reference>
                                <el-button :loading="loading" type="text" @click="check(row)">查看</el-button>
                            </template>
                            <el-table :data="gridData">
                                <el-table-column prop="replyContent" label="回复内容" />
                                <el-table-column width="160" prop="replyTime" label="回复时间" />
                            </el-table>
                        </el-popover>
                        <span v-if="!row.aiVoiceReplyList">查看</span>
                    </template>
                </el-table-column>
                <el-table-column label="操作">
                    <template #default="scope">
                        <div>
                            <el-popover placement="right" @show="handleShowPlay(scope)"
                                @before-leave="handleBeforeLeavePlay(scope)" v-if="scope.row.voiceUrl" :width="400"
                                trigger="click">
                                <template #reference>
                                    <el-button :loading="loading" type="text">播放</el-button>
                                </template>
                                <musicPlayer v-if="scope.row.voiceUrl" :ref="`audioRef${scope.$index}`"
                                    @stopCheck="stopCheck(scope.$index)" :audioSrc="scope.row.voiceUrl"
                                    v-model:audioObj="scope.row" />
                            </el-popover>
                            <el-button :loading="loading" v-if="scope.row.voiceUrl" type="text"
                                @click="handleDownload(scope.row)">下载</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>

    </div>
</template>
<script setup>
import Describe from '@/components/Describe';
import { aiDetailsById, taskDataById } from '@/api/agingManage/AlVoiceTask';
import { callStatusEnum, sendStatusEnum } from '@/utils/enum';
import MusicPlayer from '@/components/MusicPlay/musicPlayer.vue';

const { proxy } = getCurrentInstance()
import { executionTimeEnum } from "@/utils/enum";
const route = useRoute()
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        callStatus: '',
        id: route.query.id,
        taskId: route.query.id,
    },
    total: 0,
    dataList: [],
    selectedArr: [],
    loading: false
})
const gridData = ref([])
const form = ref({})
const { queryParams, total, dataList, selectedArr, loading } = toRefs(data)
const formList = ref([
    { code: 'taskTime', info: '执行时间', width: '33.3%' },
    { code: 'taskDate', info: '任务时间段', width: '33.3%' },
    { code: 'aiVoiceTimes', info: '外呼时段', width: '33.3%' },
    { code: 'recallNum', info: '重呼次数', unit: '次', width: '33.3%' },
    { code: 'recallIntervalTime', info: '重呼间隔', unit: '分钟', width: '33.3%' },
    { code: 'createTime', info: '任务创建时间', width: '33.3%' },
    { code: 'speechTemplateName', info: '话术模板', width: '33.3%' },
    { code: 'robotNum', info: '机器人数量', unit: '个', width: '33.3%' },
    { code: 'remark', info: '备注', width: '33.3%' },
    { code: 'smsTemplateName', info: '短信模板', width: '33.3%' },
])
const callList = ref([
    { code: 'callNum', info: '外呼数量', width: '16.6%' },
    { code: 'called', info: '已呼叫', width: '16.6%' },
    { code: 'connected', info: '已接通', width: '16.6%' },
    { code: 'lostCall', info: '未接通', width: '16.6%' },
    { code: 'totalCallDuration', info: '通话总时长', width: '16.6%' },
    { code: 'averageDuratio', info: '平均时长', width: '16.6%' },
])
getList()
function getList() {
    loading.value = true
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    taskDataById(reqForm).then(res => {
        dataList.value = res.rows
        total.value = res.total
    }).finally(() => loading.value = false)
}

function check(row) {
    gridData.value = row.aiVoiceReplyList
}

// 显示播放
function handleShowPlay({ row, index }) {
    proxy.$refs[`audioRef${index}`].handlePauseOrPlay();
}

// 停止播放
function handleBeforeLeavePlay({ index }) {
    proxy.$refs[`audioRef${index}`].stopAudio();
}

//当有录音播放的时候停止其他录音
function stopCheck(count) {
    dataList.value.forEach((item, index) => {
        if (index !== count) {
            proxy.$refs[`audioRef${index}`].stopAudio();
        }
    });
}

// 下载
function handleDownload(row) {
    if (row) {
        window.open(row.voiceUrl)
        return false
    }
    const reqForm = { ids: row ? row.id : String(selectedArr.value.map(item => item.id)) }
    proxy.downloadforjson('/caseManage/aiVoiceTask/exportRecordList', reqForm, `查看结果数据列表_${+new Date()}.xlsx`)
}

// 表格数据选择
function handleSelectionChange(selection) {
    selectedArr.value = selection
}

// 切换tab
function handleChangeTab() {
    queryParams.value.pageNum = 1
    getList()
}

// 获取详情
getDetails()
function getDetails() {
    aiDetailsById({ id: route.query.id }).then(res => {
        form.value = { ...res.data, callNum: 3445, called: 32, connected: 23, lostCall: 2, totalCallDuration: 3232, averageDuratio: 111 }
    })
}

// 格式化状态
function statusFor(val, type) {
    const statusObj = { 0: callStatusEnum, 1: sendStatusEnum }
    return statusObj[type] ? statusObj[type][val] : ''
}
</script>
<style lang="scss" scoped>
.data-list {
    padding: 20px;
    border-radius: 10px;
    border: 1px solid #ddd;

    .data-list-title {
        display: flex;
        margin-bottom: 10px;
        justify-content: space-between;

        .left {
            font-size: 20px;
            font-weight: bold;
        }
    }
}

.center-info {
    display: flex;
    align-items: center;
    padding: 20px 40px;
    border-radius: 10px;
    border: 1px solid #ddd;

    .center-info-left {
        width: 240px;
        text-align: center;

        img {
            width: 120px;
        }

        .center-info-msg {
            font-size: 20px;
            margin: 20px 0;
            font-weight: bold;
            color: #409eff;
        }

        .center-info-data {
            .info-data-label {
                color: #333;
                font-style: 14px;
            }

            .info-data-value {
                font-size: 18px;
                font-weight: bold;
                color: #409eff;
                margin-left: 20px;
            }
        }
    }

    .center-info-right {
        flex: 1;

        .progress-info {
            display: flex;
            padding-left: 8%;
            margin-bottom: 40px;

            span {
                font-size: 14px;
                color: #333;
                margin-right: 20px;
            }

            .el-progress {
                flex: 1;
            }
        }
    }
}
</style>
<style lang="scss">
.describe-value {
    color: #666;
}

.describe-value-call-time {
    display: flex;
    flex-wrap: wrap;

    .describe-value {
        width: 110px;
        color: #666;
    }
}
</style>