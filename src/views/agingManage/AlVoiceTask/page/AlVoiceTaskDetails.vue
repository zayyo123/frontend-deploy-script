<template>
    <div class="app-container">
        <Describe :title="form.taskName" :form="form" :list="formList" :fontSize="14" :labelWidth="100" color="#999" />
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
                    <el-progress :percentage="50" />
                </div>
                <Describe style="width:50%;" labelAlign="center" :list="callList" :fontSize="14" color="#999"
                    itemDirection="column" />
            </div>
        </div>
        <div class="data-list">
            <el-radio-group>
                <el-radio-group v-model="activetab" size="large">
                    <el-radio-button label="" value="">全部</el-radio-button>
                    <el-radio-button label="0" value="0">已接通</el-radio-button>
                    <el-radio-button label="1" value="1">未接通</el-radio-button>
                </el-radio-group>
            </el-radio-group>
            <el-table class="mt20" :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column prop="" label="被叫号码"></el-table-column>
                <el-table-column prop="" label="通话时间"></el-table-column>
                <el-table-column prop="" label="主叫号码"></el-table-column>
                <el-table-column prop="" label="通话状态"></el-table-column>
                <el-table-column prop="" label="通话时长"></el-table-column>
                <el-table-column prop="" label="短信发送状态">
                    <template #default="{ row }">
                        <div>
                            <el-button :loading="loading" type="text" @click="handleFail(row)">发送失败</el-button>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="" label="回复内容">
                    <template #default="{ row }">
                        <div>
                            <el-button :loading="loading" type="text" @click="check(row)">查看</el-button>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="" label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button :loading="loading" type="text" @click="handlePlay(row)">播放</el-button>
                            <el-button :loading="loading" type="text" @click="handleDownload(row)">下载</el-button>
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
import { aiDetailsById } from '@/api/agingManage/AlVoiceTask';
const route = useRoute()
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10
    },
    total: 0,
    dataList: [],
    selectedArr: [],
    loading: false
})
const form = ref({})
const { queryParams, total, dataList, selectedArr } = toRefs(data)
const activetab = ref('')
const formList = ref([
    { code: 'taskTime', info: '执行时间', width: '33.3%' },
    { code: 'taskDate', info: '任务时间段', width: '33.3%' },
    { code: 'aiVoiceTimes', info: '外呼时段', width: '33.3%' },
    { code: 'recallNum', info: '重呼次数', unit: '次', width: '33.3%' },
    { code: 'recallIntervalTime', info: '重呼间隔', unit: '分钟', width: '33.3%' },
    { code: 'createTime', info: '任务创建时间', width: '33.3%' },
    { code: '', info: '话术模板', width: '33.3%' },
    { code: 'robotNum', info: '机器人数量', unit: '个', width: '33.3%' },
    { code: 'remark', info: '备注', width: '33.3%' },
    { code: 'smsTemplateName', info: '短信模板', width: '33.3%' },
])
const callList = ref([
    { code: 'callNum', info: '外呼数量', width: '16.6%' },
    { code: '', info: '已呼叫', width: '16.6%' },
    { code: '', info: '已接通', width: '16.6%' },
    { code: '', info: '未接通', width: '16.6%' },
    { code: '', info: '通话总时长', width: '16.6%' },
    { code: '', info: '平均时长', width: '16.6%' },
])

function handleFail(row) {

}
function check(row) {

}
function handlePlay(row) {

}
function handleDownload(row) {

}

function handleSelectionChange(selection) {
    selectedArr.value = selection
}
getDetails()
function getDetails() {
    aiDetailsById({ id: route.query.id }).then(res => {
        form.value = res.data
    })
}
</script>
<style lang="scss" scoped>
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