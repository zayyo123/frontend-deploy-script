<template>
    <div>
        <el-form-item prop="taskName" label="任务名称">
            <el-input v-model="form.taskName" :maxlength="20" style="width:100%" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item prop="smsTemplateId" label="话术模板">
            <el-select v-model="form.smsTemplateId" style="width:100%" placeholder="请选择话术模板" filterable clearable
                @change="handleCHangeHandSMS">
                <el-option v-for="item in templateOption" :key="item.code" :label="item.info" :value="item.code" />
            </el-select>
        </el-form-item>
        <el-form-item prop="callNumber" label="外显号码">
            {{ form.callNumber }}
        </el-form-item>
        <el-form-item prop="taskDate" label="任务时段">
            <el-date-picker style="width:100%" v-model="form.taskDate" value-format="YYYY-MM-DD" type="daterange"
                range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
        </el-form-item>
        <el-form-item prop="taskTime" label="执行时间">
            <el-radio-group v-model="form.taskTime">
                <el-radio :label="0" :name="0">每天执行</el-radio>
                <el-radio :label="1" :name="1">周一至周五执行</el-radio>
            </el-radio-group>
        </el-form-item>
        <div class="outbound-time-container">
            <span class="outbound-time-title">外呼时段</span>
            <div class="outbound-time-list">
                <el-form-item class="outbound-time-item" v-for="(item, index) in form.aiVoiceTimes" :key="item.key"
                    label-width="0px" :prop="`aiVoiceTimes.${index}.callTime`"
                    :rules="{ required: true, message: '请选择外呼时段', trigger: 'change' }">
                    <el-time-picker style="width:80%;" v-model="item.callTime" :editable="false" is-range clearable
                        @blur=" handleChangeOutboundTime(`aiVoiceTimes.${index}.callTime`)" range-separator="-"
                        start-placeholder="开始时间" disabled-seconds end-placeholder="结束时间" />
                    <div class="outbound-time-btn">
                        <el-button type="info" size="large" link icon="Plus" @click="addOutboundTime(index)" />
                        <el-button type="info" size="large" v-if="index != 0" @click="removeOutboundTime(index)" link
                            icon="Delete" />
                    </div>
                </el-form-item>
            </div>
        </div>
        <el-form-item prop="recallNum" label="重呼次数">
            <el-input v-model="form.recallNum" type="number" style="width:40%" />&nbsp;次&nbsp;&nbsp;(重拨次数不能超过3次)
        </el-form-item>
        <el-form-item v-if="form.recallNum > 0" prop="recallIntervalTime" label="重呼间隔时间">
            <el-input v-model="form.recallIntervalTime" type="number" style="width:40%" />&nbsp;次&nbsp;&nbsp;
            (间隔时间为5 ~ 120分钟)
        </el-form-item>
        <el-form-item prop="remark" label="备注">
            <el-input v-model="form.remark" style="width:100%" type="textarea" placeholder="请输入备注" show-word-limit
                :maxlength="200" />
        </el-form-item>
    </div>
</template>
<script setup>
import { getTemplateOption } from "@/api/note/automatic.js"

const { proxy } = getCurrentInstance()
const props = defineProps({
    form: { type: Object, default: {} },
    rules: { type: Object, default: {} },
})
const templateOption = ref([])
// 选择时间
function handleChangeOutboundTime(field) {
    nextTick(async () => {
        try {
            await proxy.$parent.validateField(field)
        } catch (error) {
            console.log('字段没有选值：', error);
        }
    })
}

function addOutboundTime(index) {
    const addInfo = { callTime: undefined, key: +new Date() }
    props.form.aiVoiceTimes.splice(index + 1, 0, addInfo)
}
function removeOutboundTime(index) {
    props.form.aiVoiceTimes.splice(index, 1)
}

// 选择话术模板
function handleCHangeHandSMS(val) {
    props.form.smsTemplate = templateOption.value.find(item => item.code == val).info
    props.form.templateContent = templateOption.value.find(item => item.code == val).info
}

getTemplateOptionFun()
function getTemplateOptionFun() {
    getTemplateOption().then(res => {
        templateOption.value = res.data
    })
}

</script>
<style lang="scss" scoped>
.outbound-time-container {
    display: flex;
    text-align: right;

    .outbound-time-list {
        max-height: 200px;
        overflow: auto;
    }

    .outbound-time-title {
        display: inline-block;
        width: 136px;
        padding-right: 15px;
        line-height: 32px;

        &::before {
            display: inline-block;
            content: '★';
            color: red;
            font-size: 8px;
            padding-right: 3px;
            vertical-align: bottom;
        }
    }

    .outbound-time-item {
        flex: 1;
        display: flex;
        justify-content: center;
    }

    .outbound-time-btn {
        width: 20%;
        padding-left: 10px;
        text-align: left;
    }
}
</style>