<template>
  <el-dialog title="新建任务" v-model="open" append-to-body width="550px" @before-close="cancel">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="125px">
      <BaseInfo v-if="activeStep == 0" v-model:form="form" :rules="rules" />
      <HangSMS v-if="activeStep == 1" v-model:form="form" :rules="rules" />
    </el-form>
    <div v-if="![0, 1].includes(activeStep)">
      <div class="tip-msg">
        <el-button type="primary" size="small" icon="Check" circle class="mr10" />
        任务已创建成功并执行中，如需查看进度请前往任务管理中查看
      </div>
      <Describe :form="form" :list="infoList" />
    </div>
    <template #footer>
      <div>
        <el-button v-if="activeStep == 0" :loading="loading" @click="cancel">取消</el-button>
        <el-button v-if="activeStep == 0" :loading="loading" @click="nextStep" type="primary">下一步</el-button>
        <el-button v-if="activeStep == 1" :loading="loading" @click="perStep" type="primary">上一步</el-button>
        <el-button v-if="activeStep == 1" :loading="loading" @click="submit" type="primary">提交任务并执行</el-button>
        <el-button v-if="activeStep == 2" :loading="loading" @click="cancel" type="primary">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import Describe from '@/components/Describe';
import BaseInfo from './components/baseInfo';
import HangSMS from './components/hangSMS';
const { proxy } = getCurrentInstance()
const activeStep = ref(0)
const data = reactive({
  form: {
    taskName: undefined,
    speechTemplate: undefined,
    explicitNum: undefined,
    taskPeriod: undefined,
    executionTime: 0,
    recallNum: undefined,
    retryInterval: undefined,
    remarks: undefined,
    hangSMS: 1,
    smsTemplate: undefined,
    outboundTimeList: [
      { outboundTime: undefined, key: +new Date() },
    ]
  },
  rules: {
    taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }]
  },
});
const infoList = ref([
  { info: '执行时间', code: 'executionTime', width: '33.3%' },
  { info: '任务时段', code: 'taskPeriod', width: '66.6%' },
  { info: '外呼时段', code: 'outboundTimeList', width: '33.3%' },
  { info: '重呼次数', code: 'recallNum', width: '33.3%', unit: '次' },
  { info: '重呼间隔', code: 'retryInterval', width: '33.3%', unit: '分钟' },
])
const open = ref(false);
const loading = ref(false);
const { form, rules } = toRefs(data);

// 提交
function submit() {

}

function openDialog(data) {
  open.value = true
}
function cancel() { }
function perStep() {
  activeStep.value--
}
function nextStep() {
  if (activeStep.value == 0) {
    activeStep.value++
    return false
  }
}



// 自定义校验
function validateOutboundTime(rule, value, callback) {
  console.log(rule, value);
}

defineExpose({ openDialog });
</script>
<style lang="scss" scoped>
.tip-msg {
  padding: 10px 0 30px;
  text-align: center;
}
</style>