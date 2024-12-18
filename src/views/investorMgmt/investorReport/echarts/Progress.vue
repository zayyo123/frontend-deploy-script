<template>
    <div>
        <div class="progress-header two-sided-layout">
            <div class="left">
                <span class="circle" :style="{ backgroundColor: info.color }"></span>
                已回收金额
                <i>{{ setNumberToFixed(info.theAmountRecovered || 0) }}元</i>
            </div>
            <div class="right">投资金额<b>{{ setNumberToFixed(info.theAmountInvested) || 0 }}元</b></div>
        </div>
        <div class="progress-area">
            <el-progress :text-inside="true" :stroke-width="24" :color="info.color" :percentage="getPercentage()" />
            <span class="ml20">{{ info.name }}</span>
        </div>
    </div>
</template>

<script setup>
import { setNumberToFixed } from '@/utils/common';
const props = defineProps({
    info: { type: Object, default: {} }
})

function getPercentage() {
    return (((props.info.theAmountRecovered || 0) / (props.info.theAmountInvested || 1)) * 100).toFixed(2)
}
</script>

<style scoped lang="scss">
.progress-header {
    position: relative;
    padding-left: 20px;
    margin-bottom: 10px;
    width: 85%;

    .left,
    .right {
        font-size: 16px;
        color: #666;

        b {
            margin-left: 10px;
        }

        i {
            font-style: normal;
        }
    }

    .right {
        color: #333;
    }

    .circle {
        position: absolute;
        width: 10px;
        height: 10px;
        top: 50%;
        left: 5px;
        border-radius: 50%;
        transform: translateY(-50%);
        background-color: green;
    }
}

.progress-area {
    display: flex;
    align-items: center;

    .el-progress {
        width: 85%;
    }
}
</style>