<template>
    <div class="app-container">
        <el-row :getter="24">
            <el-col :span="7" :xs="24" :class="`pr20 ${agent.length && customer.length ? 'recheck' : ''}`">
                <el-form label-width="100px" ref="formRef" :model="form">
                    <el-form-item prop="seatIds" label="坐席标签">
                        <el-select v-model="form.seatIds" style="width:100%;" multiple collapse-tags
                            collapse-tags-tooltip clearable filterable placeholder="请选择坐席标签">
                            <el-option v-for="item in []" :key="item.id" :value="item.id" :label="item.modleName" />
                        </el-select>
                    </el-form-item>
                    <el-form-item prop="customerIds" label="客户标签">
                        <el-select v-model="form.customerIds" style="width:100%;" multiple collapse-tags clearable
                            filterable collapse-tags-tooltip placeholder="请选择客户标签">
                            <el-option v-for="item in []" :key="item.id" :value="item.id" :label="item.modleName" />
                        </el-select>
                    </el-form-item>
                    <!-- <el-form-item prop="retestResult" label="复检结果">
                        <el-select v-model="form.retestResult" style="width:100%;" clearable filterable
                            placeholder="请选择复检结果">
                            <el-option label="正常" value="0" />
                            <el-option label="风险" value="1" />
                        </el-select>
                    </el-form-item> -->
                    <el-form-item prop="channelType" label="左侧通道模型">
                        <el-radio-group v-model="form.channelType">
                            <el-radio :label="0">客户</el-radio>
                            <el-radio :label="1">坐席</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-form>
                <div class="tip-msg">注：系统默认左侧通道为客户，如需修改，请重新设置后提交复检。 </div>
                <div class="text-right mt20">
                    <!-- <el-button type="primary">导出文件</el-button> -->
                    <el-button type="primary">提交复检</el-button>
                </div>
                <div class="remark-list">
                    <div class="remark-item" v-for="(item, index) in agent" :key="index">
                        <span class="remark-item-info"><el-button type="text" plain icon="WarningFilled"
                                style="color:orange" />坐席：{{ item.modelName }}</span>
                        <div class="tag-sign" v-for="(tag, tagIndex) in item.modelLabel" :key="tagIndex">{{ tag }}</div>
                    </div>
                    <div class="remark-item" v-for="(item, index) in customer" :key="index">
                        <span class="remark-item-info"><el-button type="text" plain icon="WarningFilled"
                                style="color:orange" />客戶：{{ item.modelName }}</span>
                        <div class="tag-sign" v-for="(tag, tagIndex) in item.modelLabel" :key="tagIndex">{{ tag }}</div>
                    </div>
                </div>
            </el-col>
            <el-col :span="17" :xs="24">
                <div class="df-jc-sb mb10">
                    <div class="title">
                        <svg-icon icon-class="recording" class="title-icon" />录音播放
                    </div>
                    <div class="call-info">呼叫时间：{{ detailsData.startStamp }}</div>
                    <div class="call-info">主叫号码：{{ detailsData.callfrom }}</div>
                    <div class="call-info">被叫号码：{{ detailsData.callto }}</div>
                    <div class="oprea-btn">
                        <el-button type="primary" @click="handleDownload">录音下载</el-button>
                        <el-button icon="ArrowLeft" @click="toBack">返回上一级</el-button>
                    </div>
                </div>
                <wavesurfer ref="wavesurferRef" :wavesurfer-options="wavesurferOptions" show-hover
                    v-model:currentAudioTime="currentAudioTime" />
                <div class="recording-txt mt20">
                    <template v-for="(item, index) in textDataList || []" :key="index">
                        <div :class="`${item.channelId == 0 ? 'df' : 'df-ai-fe'} mb20`"
                            :style="`flex-direction: ${form.channelType == 1 && 'row-reverse'};`">
                            <div class="head-portrait client" v-if="item.channelId == 0">客</div>
                            <div class="text-box mt10 ml10">
                                <div class="time text-right mb5">{{ getChatTime(item.beginTime) }}</div>
                                <div class="text">{{ item.text }}</div>
                            </div>
                            <div class="head-portrait seat" v-if="item.channelId == 1">坐</div>
                        </div>
                    </template>
                </div>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import wavesurfer from "@/components/Wavesurfer";
import { detailsData, textDataList, seatOption, clientOption } from "@/views/risk/callLog/page/data.js";
const { proxy } = getCurrentInstance();
const route = useRoute()
const form = ref({ channelType: 0 })
const agent = ref([{ modelName: "涉嫌冒充公检法", modelLabel: "" }])
const customer = ref([{ "modelName": "表示要投诉（有投诉风险）", "modelLabel": "" }])
const wavesurferOptions = ref({
    progressColor: "#409eff",
    cursorColor: "#409eff",
    waveColor: "#409eff",
    cursorWidth: 1,
    autoplay: false,
    autoCenter: true,
    minPxPerSec: 20,
});

const currentAudioTime = ref(0); //当前播放时间
function handleDownload() {

}

onMounted(() => {
    const audioUrl = 'https://znyh.amcmj.com/record/20240604/202406041017-1d756adc-edec-4266-844b-e80a5d9a347d-105600001-17324507126.wav'
    proxy.$refs['wavesurferRef'].initWaveSurfer(audioUrl)
})

function toBack() {
    proxy.$tab.closeOpenPage({ path: route.query.path });
}
/** 获取时间 */
function getChatTime(time) {
    try {
        let startStamp = new Date(detailsData.taskTime);
        startStamp = startStamp.getTime();
        startStamp += time;
        return proxy.parseTime(startStamp);
    } catch (error) {
        return "--";
    }
}
</script>

<style lang="scss" scoped>
.recheck {
    position: relative;

    &::after {
        content: "";
        position: absolute;
        top: 192px;
        right: -60px;
        width: 200px;
        height: 200px;
        background-image: url(@/assets/images/recheck.png);
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        z-index: 1;
        pointer-events: none;
    }
}

.tip-msg {
    color: #666;
    font-size: 14px;
}

.call-info {
    font-size: 14px;
    font-weight: bold;
    color: #409eff;
}

.remark-list {
    margin-top: 40px;

    .remark-item-info {
        display: flex;
        align-items: center;

        .el-button {
            margin-right: 5px;
        }
    }
}

.title {
    display: flex;
    align-items: center;

    .title-icon {
        margin-right: 5px;
        font-size: 24px;
        color: #409eff;
    }
}

.recording-txt {
    height: 60vh;
    overflow: auto;
    padding: 10px;
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.15);
}

.head-portrait {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    text-align: center;
    line-height: 44px;
    font-weight: 900;
}

.client {
    color: #f86e6f;
    background-color: #feebec;

    &+.text-box .text {
        background-color: #f5f5f5;
    }
}

.seat {
    color: #25b9b3;
    background-color: #e1f6f4;
}

.seat-text {
    background-color: #e1f6f4;
}

.time {
    font-size: 14px;
    color: #aaa;
}

.tag-sign {
    cursor: pointer;
    font-size: 14px;
    display: inline-block;
    padding: 5px 10px;
    color: #f7aa62;
    border-radius: 5px;
    background-color: #fdf6ec;
}

.text {
    max-width: 450px;
    padding: 5px 10px;
    border-radius: 5px;
}

.df {
    display: flex;
}

.df-ai-fe {
    display: flex;
    // flex-direction: column;
    justify-content: flex-end;
}

.df-jc-sb {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
</style>