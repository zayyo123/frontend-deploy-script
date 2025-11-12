<template>
  <el-dialog title="案件回款登记" v-model="open" :before-close="cancel" width="650px" append-to-body>
    <div style="min-height:185px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="160px">
        <el-form-item label="还款类型" prop="repaymentType">
          <el-radio-group v-model="form.repaymentType">
            <el-radio label="结清还款">结清还款</el-radio>
            <el-radio label="部分还款">部分还款</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="还款渠道" prop="repaymentMode">
          <el-select style="width:90%;" v-model="form.repaymentMode" @change="repaymentModeChoose" placeholder="请选择">
            <el-option v-for="item in repayOptions" :key="item.id" :label="item.repaymentMethod"
              :value="item.repaymentMethod" />
          </el-select>
        </el-form-item>
        <el-form-item label="还款阶段" prop="repaymentStage">
          <el-select style="width:90%;" v-model="form.repaymentStage" placeholder="请选择">
            <el-option v-for="(v, i) in repaymentStageOptions" :key="i" :label="v.dictLabel" :value="v.dictLabel" />
          </el-select>
        </el-form-item>
        <!-- <el-form-item v-if="mustfield.indexOf('转账人姓名') > -1" label="转账人姓名" prop="transferorName">
          <el-input style="width:90%;" v-model="form.transferorName" placeholder="请输入转账人姓名  " />
        </el-form-item> -->
        <el-form-item v-if="mustfield.indexOf('对方开户机构') > -1" label="对方开户机构  " prop="ycAccountAgency">
          <el-input style="width:90%;" v-model="form.ycAccountAgency" placeholder="请输入对方开户机构  " />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('转账人账号') > -1" label="转账人账号" prop="accountNumber">
          <el-input style="width:90%;" v-model="form.accountNumber" onkeyup="value=value.replace(/[^0-9\*]|\s/g, '')"
            oninput="value=value.replace(/[^0-9\*]|\s/g, '')" placeholder="请输入转账人账号" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('支付宝账号') > -1" label="支付宝账号" prop="alipayAccount">
          <el-input style="width:90%;" v-model="form.alipayAccount" placeholder="请输入支付宝账号" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('交易流水号') > -1" label="交易流水号" prop="orderNo">
          <el-input style="width:90%;" v-model="form.orderNo" placeholder="请输入交易流水号" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('贷方发生额/元(收入)') > -1" label="还款金额" prop="repaymentMoney">
          <el-input style="width:90%;" type="number" v-model="form.repaymentMoney" placeholder="请输入贷方发生额/元(收入)" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('交易时间') > -1" label="交易时间" prop="repaymentDate">
          <el-date-picker v-model="form.repaymentDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择交易时间" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('还款期数') > -1" label="请填写还款期数" prop="pepaymentPeriod">
          <el-input style="width:90%;" type="number" v-model="form.pepaymentPeriod" placeholder="请填写还款期数"
            maxlength="3" />
        </el-form-item>
        <el-form-item label="转账人是否为本人" prop="myself">
          <el-radio-group v-model="form.myself" @change="handleChangeMySelf">
            <el-radio v-for="(v, i) in isNoEnum" :key="i" :label="i">{{ v }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="form.myself == 0" label="实际转账人姓名" prop="transferorName">
          <el-input style="width:90%;" v-model="form.transferorName" placeholder="请输入实际转账人姓名" maxlength="20" />
        </el-form-item>
        <el-form-item v-if="form.isInstalments" label="请填写分期期数" prop="repaymentInstalments">
          <el-input style="width:90%;" v-model="form.repaymentInstalments" placeholder="请填写分期期数" maxlength="20" />
        </el-form-item>
        <el-form-item label="回款凭证" prop="repaymentProof">
          <FileUpload 
            v-model:fileList="fileList" 
            :limit="1"
            :fileType="fileType"
            :fileSize="5" 
            uploadFileUrl="/file/upload" 
            gateway="" 
            btnText="选取文件"
            :auto-upload="false"
            @success="handleUploadSuccess"
            style="width:100%;" />
          <!-- <div class="tip-msg">
            支持扩展名： {{ fileType.join('、') }} 文件数量限制1个<br />
          </div> -->
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="antiShake(submit)">确定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 二级确认弹框 -->
  <el-dialog v-model="confirmDialogVisible" width="450px" :close-on-click-modal="false" :show-close="false" append-to-body>
    <div class="confirm-content">
      <div class="icon-container">
        <el-icon class="warning-icon"><Warning /></el-icon>
      </div>
      <span>{{ confirmMessage }}</span>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="antiShake(confirmSubmit)">继续提交</el-button>
        <el-button @click="cancelConfirm">返回修改</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { Warning } from '@element-plus/icons-vue';
import { selectRepaymentSetup,getRepaymentStageEnumsApi,insertPayment,determineTheAmount,getRegisterPayment } from "@/api/assets/casemanage.js"
import { isNoEnum } from "@/utils/enum";
import { antiShake } from "@/utils/ruoyi";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["getcaseDetailInfo"]);
const fileList = ref([])
const fileType = ref(["jpg", "png", "jpeg"])
const repaymentStageOptions = ref([])
const open = ref(false);
const loading = ref(false);
const confirmDialogVisible = ref(false);
const confirmMessage = ref('');
const data = reactive({
  form: { myself: '1' },
  rules: {
    repaymentType: [{ required: true, message: "请选择还款类型！", trigger: "blur" }],
    repaymentMode: [{ required: true, message: "请选择还款渠道！", trigger: "change" }],
    repaymentStage: [{ required: true, message: "请选择还款阶段！", trigger: "change" }],
    myself: [{ required: true, message: "请选择转账是否为本人！", trigger: "change" }],
    pepaymentPeriod: [{ required: true, message: "请填写还款期数", trigger: "change" }],
    transferorName: [
      { required: true, message: "请输入实际转账人姓名！", trigger: "blur" },
      { required: true, pattern: /^\S*$/, message: "请不要输入空格", trigger: "blur", },
    ],
    accountNumber: [
      { required: true, message: "请输入转账人账号！", trigger: "blur" },
      { pattern: /^[0-9\*]+$/, message: "请输入数字和*的符号", trigger: "blur", },
    ],
    repaymentInstalments: [
      { required: true, message: "请填写分期期数！", trigger: "blur" },
      { pattern: /^[0-9]+$/, message: "请输入数字", trigger: "blur", },
    ],
    ycAccountAgency: [
      { required: true, message: "请输入对方开户机构！", trigger: "blur" },
      { pattern: /^\S*$/, message: "请不要输入空格", trigger: "blur", },
    ],
    alipayAccount: [
      { required: true, message: "请输入支付宝账号！", trigger: "blur" },
      { pattern: /^\S*$/, message: "请不要输入空格", trigger: "blur", },
    ],
    orderNo: [
      { required: true, message: "请输入交易流水号！", trigger: "blur" },
      { pattern: /^\S*$/, message: "请不要输入空格", trigger: "blur", },
    ],
    repaymentMoney: [
      { required: true, message: "请输入贷方发生额/元(收入)！", trigger: "blur" },
      { pattern: /(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '请输⼊正确的格式,可保留两位⼩数' }
    ],
    repaymentDate: [{ required: true, message: "请选择交易时间！", trigger: "change" }],
    repaymentProof: [{ required: true, message: "请上传回款凭证！", trigger: "blur" }],
  },
});
const { form, rules } = toRefs(data);

const repayOptions = ref([]); //还款渠道下拉
const mustfield = ref([]); //还款渠道的必填字段

// 修改本人
function handleChangeMySelf() {
  nextTick(() => {
    const { myself, clientName } = form.value
    form.value.transferorName = myself == 0 ? null : clientName
  })
}

//打开弹窗
function opendialog(data) {
  form.value = { ...form.value, ...data, myself: '1' }
  handleChangeMySelf()
  getRepaymentStageEnumsFun()
  selectRepaymentSetup().then((res) => {
    repayOptions.value = res.data;
    open.value = true;
  });
}


function getRepaymentStageEnumsFun() {
  getRepaymentStageEnumsApi().then(res => {
    repaymentStageOptions.value = res.data
  })
}

//还款渠道选择，获取必填字段
function repaymentModeChoose(val) {
  let notClear = ["repaymentMode", "repaymentType", 'transferorName', 'clientName', 'isInstalments', 'myself', 'caseId']; //不清空字段
  Object.keys(form.value).map((key) => {
    if (notClear.indexOf(key) === -1) {
      form.value[key] = undefined;
    }
  });
  // 清空文件列表
  fileList.value = [];

  let id = undefined;
  for (let i = 0; i < repayOptions.value.length; i++) {
    const item = repayOptions.value[i];
    if (item.repaymentMethod == val) {
      id = item.id;
      break;
    }
  }
  getRegisterPayment(id).then((res) => {
    mustfield.value = res.data;
  });
}

// 文件上传成功回调 - 参考参考文件的实现
function handleUploadSuccess(response, file, fileList) {
  const { code, data } = response;
  if (code === 200 && data && data.fileUrl && data.fileUrl.length > 0) {
    form.value.repaymentProof = data.fileUrl[0];
  }
}

// 监听文件列表变化，获取上传后的文件URL
watch(fileList, (newList) => {
  if (newList && newList.length > 0) {
    const uploadedFile = newList
    form.value.repaymentProof = uploadedFile[0].response.data.url;
  } else {
    form.value.repaymentProof = undefined;
  }
}, { deep: true });

//检查是否需要确认
function checkNeedConfirm() {
  form.value.repaymentMoney = parseFloat(form.value.repaymentMoney);
  // caseId 已在 opendialog 方法中从父组件传入，无需从路由获取
  const reqForm = JSON.parse(JSON.stringify(form.value))
  delete reqForm.clientName

  // 构建determineTheAmount接口需要的参数
  const checkParams = {
    caseId: form.value.caseId,
    repaymentMoney: form.value.repaymentMoney,
    isSettlement: form.value.repaymentType === '结清还款'
  };
  // 使用determineTheAmount接口验证回款金额
  loading.value = true;
  return determineTheAmount(checkParams).then(res => {
    loading.value = false;
    const { code, msg, data } = res;

    if (code !== 200) {
      proxy.$modal.msgError(msg);
      return Promise.reject(msg);
    }

    // 如果msg为null或空字符串，直接提交，不显示确认弹框
    if (!msg) {
      return submitForm(reqForm);
    }

    // 设置确认消息为接口返回的msg
    confirmMessage.value = msg;
    confirmDialogVisible.value = true;
    return Promise.reject('需要确认');
  }).catch(err => {
    if (err === '需要确认') {
      return Promise.reject(err);
    }
    loading.value = false;
    return Promise.reject(err);
  });
}

// 提交表单
function submitForm(reqForm) {
  loading.value = true;
  return insertPayment(reqForm).then(() => {
    proxy.$modal.msgSuccess("操作成功!");
    emit("getcaseDetailInfo");
    cancel();
  }).finally(() => loading.value = false);
}

// 确认对话框 - 继续提交
function confirmSubmit() {
  const reqForm = JSON.parse(JSON.stringify(form.value))
  delete reqForm.clientName
  
  confirmDialogVisible.value = false;
  submitForm(reqForm);
}

// 确认对话框 - 返回修改
function cancelConfirm() {
  confirmDialogVisible.value = false;
}

//提交
function submit() {
  nextTick(() => {
    proxy.$refs["formRef"].validate((valid) => {
      if (valid) {
        checkNeedConfirm().catch(err => {
          if (err !== '需要确认') {
            proxy.$modal.msgError("操作失败: " + err);
          }
        });
      }
    });
  });
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = { myself: '1' };
  mustfield.value = []
  fileList.value = []
}

//取消
function cancel() {
  reset();
  open.value = false;
}

defineExpose({
  opendialog,
});

</script>

<style lang="scss" scoped>
.confirm-content {
  display: flex;
  padding: 20px 0;
  
  .icon-container {
    display: flex;
    align-items: flex-start;
    margin-right: 10px;
    padding-top: 2px; // 微调图标位置，使其与文本第一行更精确对齐
  }
  
  .warning-icon {
    font-size: 24px;
    color: #E6A23C;
  }
  
  span {
    font-size: 16px;
    line-height: 1.5;
    flex: 1;
  }
}

.note {
  font-size: 13px;
  color: #2a82e4;
  line-height: 20px;
}

.tip-msg {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}
</style>
