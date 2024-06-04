<template>
    <div>
        <el-form-item prop="taskName" label="任务名称">
            <el-input v-model="form.taskName" :maxlength="20" style="width:100%" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item prop="speechTemplateName" label="话术模板">
            <el-select v-model="form.speechTemplateName" style="width:100%" placeholder="请选择话术模板" filterable clearable>
                <el-option v-for="item in templateOption" :key="item" :label="item" :value="item" />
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
            <el-radio-group v-model="form.taskTime" @change="handleChangeTime">
                <el-radio v-for="(item, index) in executionTimeEnum" :key="index" :label="index" :name="index">
                    {{ item }}
                </el-radio>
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
                        format="HH:mm" start-placeholder="开始时间" value-format="HH:mm" disabled-seconds
                        :disabled-hours="disabledHours" end-placeholder="结束时间" />
                    <div class="outbound-time-btn">
                        <el-button type="info" size="large" :disabled="form.aiVoiceTimes.length == 5"
                            @click="addOutboundTime(index)" link icon="Plus" />
                        <el-button type="info" size="large" v-if="index != 0" @click="removeOutboundTime(index)" link
                            icon="Delete" />
                    </div>
                </el-form-item>
            </div>
        </div>
        <el-form-item prop="recallNum" label="重呼次数">
            <el-input v-model="form.recallNum" onkeyup="value=value.replace(/[^\d]/g, '')"
                style="width:40%" />&nbsp;次&nbsp;&nbsp;(重拨次数不能超过3次)
        </el-form-item>
        <el-form-item v-if="form.recallNum > 0" prop="recallIntervalTime" label="重呼间隔时间">
            <el-input v-model="form.recallIntervalTime" oninput="value=value.replace(/[^\d]/g, '')"
                style="width:40%" />&nbsp;次&nbsp;&nbsp;
            (间隔时间为5 ~ 120分钟)
        </el-form-item>
        <el-form-item prop="remark" label="备注">
            <el-input v-model="form.remark" style="width:100%" type="textarea" placeholder="请输入备注" show-word-limit
                :maxlength="200" />
        </el-form-item>
    </div>
</template>
<script setup>
import { getTemplateOption } from "@/api/options";
import { executionTimeEnum } from "@/utils/enum";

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

// 选择执行时间
function handleChangeTime(val) {
    props.form.taskTimeName = executionTimeEnum[val]
}

function addOutboundTime(index) {
    if (props.form.aiVoiceTimes.length > 4) {
        proxy.$modal.msgWarning('外呼时段已经上限！')
        return false
    }
    const addInfo = { callTime: undefined, key: +new Date() }
    props.form.aiVoiceTimes.splice(index + 1, 0, addInfo)
}
function removeOutboundTime(index) {
    props.form.aiVoiceTimes.splice(index, 1)
}

getTemplateOptionFun()
function getTemplateOptionFun() {
    getTemplateOption().then(res => {
        templateOption.value = res.data
    })
}

// 禁止时间
function disabledHours() {
    const disabledHourArr = []
    for (let i = 0; i < 24; i++) {
        if (i >= 8 && i <= 21) continue
        disabledHourArr.push(i)
    }
    return disabledHourArr;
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
        width: 150px;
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