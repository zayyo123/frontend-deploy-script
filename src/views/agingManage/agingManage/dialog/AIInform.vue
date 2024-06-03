<template>
  <el-dialog title="新建任务" v-model="open" append-to-body width="580px" :before-close="cancel">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="140px">
      <BaseInfo v-if="activeStep == 0" v-model:form="form" :rules="rules" />
      <HangSMS v-if="activeStep == 1" v-model:form="form" :rules="rules" />
    </el-form>
    <div v-if="![0, 1].includes(activeStep)">
      <div class="tip-msg">
        <el-button type="primary" size="small" icon="Check" circle class="mr10" />
        任务已创建成功并执行中，如需查看进度请前往任务管理中查看
      </div>
      <Describe :form="form" :list="infoList">
        <template #aiVoiceTimes="{ fieldInfo }">
          <div class="time-list">
            <div v-for="(item, index) in fieldInfo" :key="index">
              {{
                ` ${item.callTime[0]} - ${item.callTime[1]} `
              }}
            </div>
          </div>
        </template>
        <template #taskDate="{ fieldInfo }">
          <div>
            {{ `${fieldInfo[0] && fieldInfo[0].replaceAll('-', '/')}-${fieldInfo[1] && fieldInfo[1].replaceAll('-',
              '/')}` }}
          </div>
        </template>
      </Describe>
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
import { executionTimeEnum } from "@/utils/enum";
import Describe from '@/components/Describe';
import BaseInfo from './components/baseInfo';
import HangSMS from './components/hangSMS';
import { addAiTask } from '@/api/agingManage/AlVoiceTask';
const { proxy } = getCurrentInstance()
const activeStep = ref(0)

const data = reactive({
  form: {
    isSend: 0,
    recallNum: 0,
    remark: undefined,
    taskDate: undefined,
    taskTime: undefined,
    taskName: undefined,
    speechTemplateName: undefined,
    recallIntervalTime: undefined,
    smsTemplateName: '无挂机短信模板，请联系管理员添加；',
    aiVoiceTimes: [
      { callTime: [], key: +new Date() },
    ]
  },
  rules: {
    taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
    speechTemplateName: [{ required: true, message: '请选择话术模板', trigger: 'change' }],
    taskDate: [{ required: true, message: '请选择任务时段', trigger: 'change' }],
    taskTime: [{ required: true, message: '请选择执行时间', trigger: 'change' }],
    isSend: [{ required: true, message: '请选择是否添加挂机短信', trigger: 'change' }],
    recallNum: [
      { required: true, message: '请输入重呼次数', trigger: 'blur' },
      { pattern: /^[0123]$/, message: '请输入0、1、2、3', trigger: 'blur' },
    ],
    recallIntervalTime: [
      { required: true, message: '请输入重呼间隔时间', trigger: 'blur' },
      { pattern: /^[56789]{1}$|^1(\d{1}|1\d{1}|20)$|^\d{2}$/, message: '请输入5～120的数字', trigger: 'blur' },
    ],
  },
});
const infoList = ref([
  { info: '执行时间', code: 'taskTimeName', width: '33.3%' },
  { info: '任务时段', code: 'taskDate', width: '66.6%' },
  { info: '外呼时段', code: 'aiVoiceTimes', width: '33.3%' },
  { info: '重呼次数', code: 'recallNum', width: '33.3%', unit: '次' },
  { info: '重呼间隔', code: 'recallIntervalTime', width: '33.3%', unit: '分钟' },
])
const open = ref(false);
const loading = ref(false);
const { form, rules } = toRefs(data);

// 提交
function submit() {
  proxy.$refs['formRef'].validate(valid => {
    if (valid) {
      loading.value = true
      const reqForm = JSON.parse(JSON.stringify(form.value))
      reqForm.taskStartDate = reqForm.taskDate[0]
      reqForm.taskEndDate = reqForm.taskDate[1]
      reqForm.aiVoiceTimes.forEach(item => {
        item.callStartTime = item.callTime[0]
        item.callEndTime = item.callTime[1]
      })
      reqForm.callPhoneNumber = reqForm.callPhoneNumber ? reqForm.callPhoneNumber : '18940071344'
      addAiTask(reqForm).then(res => {
        if (res.code == 200) {
          activeStep.value++
          proxy.$modal.msgSuccess('操作成功')
        }
      }).finally(() => loading.value = false)
    }
  })
}

function openDialog(data) {
  activeStep.value = 0
  if (data.allQuery) {
    form.value.timeManageParam = data
  } else {
    form.value.caseIds = data.caseIdsStr.split(',')
    form.value.timeManageParam = { allQuery: false, pageNum: data.pageNum, pageSize: data.pageSize }
  }
  form.value.allQuery = data.allQuery
  open.value = true
}
function cancel() {
  open.value = false
  form.value = {
    isSend: 0,
    recallNum: 0,
    remark: undefined,
    taskDate: [],
    taskTime: undefined,
    taskName: undefined,
    speechTemplateName: undefined,
    recallIntervalTime: undefined,
    smsTemplateName: '无挂机短信模板，请联系管理员添加；',
    aiVoiceTimes: [
      { callTime: [], key: +new Date() },
    ]
  }
}
function perStep() {
  activeStep.value--
}
function nextStep() {
  proxy.$refs['formRef'].validate(valid => {
    if (valid) {
      if (activeStep.value == 0) {
        activeStep.value++
        return false
      }
    }
  })
}


defineExpose({ openDialog });
</script>
<style lang="scss" scoped>
.tip-msg {
  font-size: 16px;
  font-weight: bold;
  padding: 10px 0 30px;
  text-align: center;
}

.time-list {
  max-height: 200px;
  overflow: auto;
}
</style>