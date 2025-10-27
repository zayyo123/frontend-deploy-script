<template>
  <el-dialog title="申请减免" v-model="open" :before-close="cancel" width="950px" append-to-body>
    <div class="reduction-area">
      <el-descriptions>
            <el-descriptions-item v-for="v in descriptionList" :label="v.label" :key="v">
          <span :style="`color:${v.color}`">{{ thousandsSeparator((caseInfoData.infoLoan || {})[v.prop]) }}</span> 元
        </el-descriptions-item>
      </el-descriptions>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="150px">
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item prop="recordType" label="减免方案">
              <el-radio-group v-model="form.recordType">
                <el-radio v-for="(v, i) in reductionWayEnum" :key="v" :label="i" :name="i">{{ v }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item prop="amountAfterDeduction" label="减免后应还金额">
              <template #label>
                <el-tooltip content="减免后应还金额为应还总额" placement="top">
                  <el-icon color="#e6a23c">
                    <QuestionFilled />
                  </el-icon>
                </el-tooltip>
                减免后应还金额
              </template>
              <el-input type="number" v-model="form.amountAfterDeduction" placeholder="请输入减免后应还金额" style="width: 90%"
                @change="handleChangePaymentPlan" />&nbsp;元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="减免金额">
              {{ (((caseInfoData.infoLoan || {}).yhDebtAmount || 0) - (form.amountAfterDeduction || 0)).toFixed(2) }}元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item prop="afterReductionDate" label="减免后还款日">
              <el-date-picker v-model="form.afterReductionDate" type="date" placeholder="请选择减免后还款日"
                value-format="YYYY-MM-DD" style="width: 90%" @change="handleChangePaymentPlan" />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.recordType == '1'">
            <el-form-item prop="stagingNum" label="分期期数">
              <el-input type="number" v-model="form.stagingNum" @change="handleChangePaymentPlan" placeholder="请输入分期期数"
                style="width: 90%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item prop="reliefReason" label="减免申请原因">
              <el-select v-model="form.reliefReason" multiple collapse-tags collapse-tags-tooltip
                placeholder="请选择减免申请原因" style="width: 90%">
                <el-option v-for="v in reasonOptions" :key="v" :label="v.info" :value="v.code" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item prop="reason" label="备注">
              <el-input v-model="form.reason" type="textarea" placeholder="因上述原因申请减免的具体情况及减免后还款计划" :rows="3"
                maxlength="300" />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="dataList.length">
            <el-form-item>
              <div>分期还款计划表</div>
              <el-table :data="dataList" height="200px">
                <el-table-column label="还款期数" prop="hkPeriodsNumber" align="center" />
                <el-table-column label="应还日期" prop="yhDate" align="center" />
                <el-table-column label="应还总额" prop="jhYhMoney" :formatter="row => thousandsSeparator(row.jhYhMoney)"
                  align="center" />
              </el-table>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item prop="uploadCredentials" label="上传凭证">
              <FileUpload class="chagre-flie-upload" v-model:fileList="fileList" :limit="10" :fileType="fileType"
                :fileSize="5" style="width:100%;" uploadFileUrl="/file/upload" gateway="" />
              <div class="tip-msg">
                支持扩展名： {{ fileType.join('、') }} 文件数量限制10个<br />
                <span style="color:red;">请按照实际情况上传正确的减免材料，包括但不限于减免申请书、征信报告、共债凭证、重病材料等资料。</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="antiShake(submit)">确定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import {  getCaseInfo } from "@/api/details/details";
import { getReductionReasonApi,initialRepaymentPlanApi,insertReduction } from "@/api/assets/casemanage.js"
import { reductionWayEnum } from "@/utils/enum";
import { thousandsSeparator } from "@/utils/common"
import { antiShake } from "@/utils/ruoyi";
const { proxy } = getCurrentInstance();
const props = defineProps({
  infoLoan: { type: Object, default: {} }
})

// 案件详情数据
const caseInfoData = ref({});
const dataList = ref([])
const emit = defineEmits(["getDetails"]);
const descriptionList = ref([
  { label: '债权总金额', prop: 'entrustMoney', color: 'blue' },
  { label: '委托金额', prop: 'yhDebtAmount', color: 'red' },
  { label: '剩余应还债权金额', prop: 'remainingDue', color: 'red' },
  { label: '债权本金', prop: 'residualPrincipal', color: 'blue' },
  { label: '剩余应还本金', prop: 'syYhPrincipal', color: 'red' },
  { label: '债转后累计已还', prop: 'amountCalledBack', color: 'red' },
])
const reasonOptions = ref([])
const open = ref(false);
const loading = ref(false);
const fileType = ref(["jpg", "png", "xls", "xlsx", "docx", "doc", "pdf"])
const fileList = ref([])
const data = reactive({
  form: {},
  rules: {
    amountAfterDeduction: [
      { required: true, message: "请输入减免后应还金额！", trigger: "blur" },
      {
        pattern: /(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/,
        message: "请输⼊正确的格式,可保留两位⼩数",
      },
    ],
    afterReductionDate: [
      { required: true, message: "请选择减免后还款日！", trigger: "change" },
    ],
    reliefReason: [{ required: true, message: "请选择减免原因！", trigger: "blur" }],
    stagingNum: [
      { required: true, message: "请输入分期期数！", trigger: "blur" },
      { pattern: /^[1-9]\d*$/, message: "分期期数必须是大于0的整数！", trigger: "blur" }
    ],
  },
});
const { form, rules } = toRefs(data);

//打开弹窗
function opendialog(caseId) {
  reset();
  getReductionReasonFun()
  form.value.caseId = caseId;
  
  // 通过caseId获取案件详情信息
  getCaseInfo(caseId).then((res) => {
    caseInfoData.value = res.data;
    // 剩余应还金额
    form.value.remainingDue = res.data.infoLoan?.remainingDue || 0;
  }).catch(err => {
    console.error('获取案件详情失败:', err);
  });
  
  open.value = true;
}


//重置表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    recordType: '0'
  };
  fileList.value = [];
}

//提交
function submit() {
  form.value.reductionFile = fileList.value.map(v => {
    return {
      firstName: v.response?.data?.name || '',
      modifyName: v.response?.data?.originalFilename || '',
      fileUrl: v.response?.data?.url || '',
    };
  });
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      const reqForm = JSON.parse(JSON.stringify(form.value))
      if (reqForm.recordType == 0) {
        reqForm.stagingNum = 1
      }
      reqForm.infoPlanVoList = dataList.value
      // 使用从接口获取的债权信息
      const loanInfo = caseInfoData.value.infoLoan || {};
      reqForm.amountDeduction = ((loanInfo.yhDebtAmount || 0) - (form.value.amountAfterDeduction || 0)).toFixed(2)
      reqForm.amountCalledBack = loanInfo.amountCalledBack || 0
      reqForm.yhDebtAmount = loanInfo.yhDebtAmount || 0
      reqForm.reliefReason = String(form.value.reliefReason)
      insertReduction(reqForm).then((res) => {
        proxy.$modal.msgSuccess("申请提交成功！");
        emit("getDetails");
        cancel();
      }).finally(() => loading.value = false);
    }
  });
}

// 获取分期计划表
function handleChangePaymentPlan() {
  // 先验证表单字段，验证不通过则不触发API
  const fieldsToValidate = ['amountAfterDeduction', 'afterReductionDate'];
  if (form.value.recordType == '1') {
    fieldsToValidate.push('stagingNum');
  }
  
  proxy.$refs["formRef"].validateField(fieldsToValidate, (valid) => {
    // 如果验证通过，才调用API生成还款计划
    if (valid) {
      // 使用从接口获取的债权信息
      const loanInfo = caseInfoData.value.infoLoan || {};
      const reqForm = {
        amountDeduction: ((loanInfo.yhDebtAmount || 0) - (form.value.amountAfterDeduction || 0)).toFixed(2),
        amountAfterDeduction: form.value.amountAfterDeduction,
        amountCalledBack: loanInfo.amountCalledBack || 0,
        yhDebtAmount: loanInfo.yhDebtAmount || 0,
        afterReductionDate: form.value.afterReductionDate,
        reliefValidity: form.value.reliefValidity,
        reliefReason: String(form.value.reliefReason),
        stagingNum: form.value.stagingNum,
        recordType: form.value.recordType,
      }
      if (reqForm.recordType == 0) {
        reqForm.stagingNum = 1
      }
      nextTick(() => {
        if (reqForm.stagingNum) {
          initialRepaymentPlanApi(reqForm).then(res => {
            dataList.value = res.data
          })
        } else {
          dataList.value = []
        }
      })
    } else {
      // 验证不通过，清空还款计划表
      dataList.value = []
    }
  })
}

// 获取减免原因下拉
function getReductionReasonFun() {
  getReductionReasonApi().then(res => {
    reasonOptions.value = res.data || [];
  }).catch(err => {
    console.error('获取减免原因下拉失败:', err);
    reasonOptions.value = [];
  });
}

//取消
function cancel() {
  reset();
  open.value = false;
}
defineExpose({ opendialog, });
</script>

<style scoped>
:deep(.el-upload-list__item-name) {
  white-space: break-spaces;
  width: 70%;
}

.reduction-area {
  max-height: 65vh;
  padding: 0 20px;
  overflow: auto;
}

.tip-msg {
  font-size: 12px;
}
</style>
