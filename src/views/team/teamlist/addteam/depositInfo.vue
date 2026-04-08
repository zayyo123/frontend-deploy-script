<template>
  <div class="team-set">
    <div class="title">保证金信息</div>
    <div class="pd20 form-box">
      <el-form
        ref="depositRef"
        :model="form"
        :rules="rules"
        label-width="170px"
        class="deposit-form"
      >
        <el-row :gutter="20">
          <el-col :span="14" class="deposit-left">
            <el-form-item label="机构名称">
              <el-input v-model="form.cname" disabled />
            </el-form-item>
            <el-form-item label="是否需要缴纳保证金" prop="needDeposit">
              <el-radio-group v-model="form.needDeposit">
                <el-radio :label="0">是</el-radio>
                <el-radio :label="1">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="form.needDeposit === 1" label="备注" prop="remark" required>
              <el-input
                v-model="form.remark"
                type="textarea"
                :rows="3"
                maxlength="100"
                show-word-limit
                placeholder="请输入备注"
              />
            </el-form-item>
            <el-form-item
              v-if="form.needDeposit === 1"
              label="特殊报备附件"
              prop="reportingAttachment"
            >
              <CustomUpload
                v-model="form.reportingAttachment"
                :multiple="true"
                :limit="99"
              />
            </el-form-item>
            <template v-if="form.needDeposit === 0">
            <el-form-item label="是否更换主体" prop="changeSubject">
              <el-select v-model="form.changeSubject" placeholder="请选择是否更换主体">
                <el-option :value="1" label="是" />
                <el-option :value="0" label="否" />
              </el-select>
            </el-form-item>
            <el-form-item label="要求保证金金额" prop="requiredAmount">
              <el-input
                v-model="form.requiredAmount"
                placeholder="请输入要求保证金金额"
                @input="onMoneyInput('requiredAmount')"
              >
                <template #append>元</template>
              </el-input>
            </el-form-item>
            <el-form-item label="实际缴纳的保证金金额" prop="actualAmount">
              <el-input
                v-model="form.actualAmount"
                placeholder="请输入实际缴纳的保证金金额"
                @input="onMoneyInput('actualAmount')"
              >
                <template #append>元</template>
              </el-input>
            </el-form-item>
            <el-form-item label="保证金缴纳主体" prop="paySubject">
              <el-input v-model="form.paySubject" placeholder="请输入金缴纳主体" />
            </el-form-item>
            <el-form-item label="保证金缴纳方式" prop="payMethod">
              <el-input v-model="form.payMethod" placeholder="请输入保证金缴纳方式" />
            </el-form-item>
            <el-form-item label="保证金缴纳的时间" prop="payTime">
              <el-date-picker
                v-model="form.payTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择时间"
              />
            </el-form-item>
            <el-form-item label="保证金是否开收据" prop="needReceipt">
              <el-select v-model="form.needReceipt" placeholder="请选择保证金是否开收据">
                <el-option :value="1" label="是" />
                <el-option :value="0" label="否" />
              </el-select>
            </el-form-item>
            <el-form-item label="收据流程时间" prop="receiptProcessTime">
              <el-date-picker
                v-model="form.receiptProcessTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择时间"
              />
            </el-form-item>
            <el-form-item
              label="是否收到委托账号信息清理书"
              prop="receivedClearance"
            >
              <el-select v-model="form.receivedClearance" placeholder="请选择是否收到委托账号信息清理书">
                <el-option :value="1" label="是" />
                <el-option :value="0" label="否" />
              </el-select>
            </el-form-item>
            <el-form-item
              label="收到委托账号信息清理书时间"
              prop="clearanceReceiveTime"
            >
              <el-date-picker
                v-model="form.clearanceReceiveTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择时间"
              />
            </el-form-item>
            </template>
          </el-col>
          <el-col :span="10">
            <template v-if="form.needDeposit === 0">
            <el-form-item label="保证金缴纳的电子凭证">
              <CustomUpload
                v-model="form.depositVoucherFiles"
                :multiple="true"
                :limit="99"

              />
            </el-form-item>
            <el-form-item label="保证金收据">
              <CustomUpload
                v-model="form.depositReceiptFiles"
                :multiple="true"
                :limit="99"
              />
            </el-form-item>
            </template>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, watch } from "vue";
import { verification } from "@/api/team/team";
import CustomUpload from "@/components/CustomUpload/index.vue";

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["update:modelValue"]);

const depositRef = ref();
const AMOUNT_MAX = 9999999999.99;

const validateAmount = (value, requiredText) => {
  if (!value || value.trim() === "") {
    return requiredText;
  }

  const val = value.trim();
  const amountReg = /^(([1-9]\d*)|0)(\.\d{1,2})?$/;
  if (!amountReg.test(val)) {
    return "金额格式不正确，请输入最多2位小数的非负数";
  }

  const amountNum = Number(val);
  if (!Number.isFinite(amountNum)) {
    return "金额格式不正确";
  }

  if (amountNum > AMOUNT_MAX) {
    return `金额不能超过${AMOUNT_MAX}`;
  }

  return "";
};

const onMoneyInput = (field) => {
  const value = `${form.value[field] ?? ""}`;
  form.value[field] = value.replace(/[^0-9.]/g, "");
};

const getFileUrl = (file) =>
  file?.fileUrl || file?.url || file?.response?.data?.url || file?.response?.url || "";
const getFileName = (file) =>
  file?.fileName ||
  file?.name ||
  file?.response?.data?.originalFilename ||
  file?.response?.data?.fileName ||
  file?.response?.data?.name ||
  "";
const normalizeUploadFiles = (files = []) =>
  (files || []).map((file, idx) => ({
    ...file,
    uid: file?.uid ?? file?.id ?? `${Date.now()}_${idx}`,
    name: file?.name ?? file?.fileName ?? file?.response?.data?.originalFilename ?? "",
    url: file?.url ?? file?.fileUrl ?? file?.response?.data?.url ?? "",
    fileName: file?.fileName ?? file?.name ?? file?.response?.data?.originalFilename ?? "",
    fileUrl: file?.fileUrl ?? file?.url ?? file?.response?.data?.url ?? "",
    status: file?.status ?? "success",
  }));

const data = reactive({
  form: {
    cname: props.modelValue.cname,
    needDeposit: props.modelValue.needDeposit ?? 0,
    reportingAttachment: normalizeUploadFiles(
      props.modelValue.reportingAttachment || props.modelValue.depositRefundVoucherFiles || []
    ),
    changeSubject: props.modelValue.changeSubject,
    requiredAmount: props.modelValue.requiredAmount,
    actualAmount: props.modelValue.actualAmount,
    paySubject: props.modelValue.paySubject,
    payMethod: props.modelValue.payMethod,
    payTime: props.modelValue.payTime,
    needReceipt: props.modelValue.needReceipt,
    receiptProcessTime: props.modelValue.receiptProcessTime,
    receivedClearance: props.modelValue.receivedClearance,
    clearanceReceiveTime: props.modelValue.clearanceReceiveTime,
    depositVoucherFiles: props.modelValue.depositVoucherFiles || [],
    depositReceiptFiles: props.modelValue.depositReceiptFiles || [],
    remark: props.modelValue.remark ?? props.modelValue.notes ?? "",
  },
  // 跟踪原始附件数据，用于处理删除逻辑
  originalAttachments: {
    depositVoucherFiles: props.modelValue.depositVoucherFiles || [],
    depositReceiptFiles: props.modelValue.depositReceiptFiles || [],
    reportingAttachment: normalizeUploadFiles(
      props.modelValue.reportingAttachment || props.modelValue.depositRefundVoucherFiles || []
    ),
  },
  rules: {
    requiredAmount: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (form.value.needDeposit !== 0) {
            callback();
            return;
          }
          const errorMsg = validateAmount(value, "请输入要求保证金金额");
          if (errorMsg) {
            callback(new Error(errorMsg));
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ],
    actualAmount: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (form.value.needDeposit !== 0) {
            callback();
            return;
          }
          const errorMsg = validateAmount(value, "请输入实际缴纳的保证金金额");
          if (errorMsg) {
            callback(new Error(errorMsg));
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ],
    payTime: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (form.value.needDeposit === 0 && !value) {
            callback(new Error("请选择保证金缴纳时间"));
          } else {
            callback();
          }
        },
        trigger: "change",
      },
    ],
    reportingAttachment: [
      {
        validator: (rule, value, callback) => {
          callback();
        },
        trigger: "change",
      },
    ],
    remark: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (form.value.needDeposit !== 1) {
            callback();
            return;
          }
          const val = String(value ?? "").trim();
          if (!val) {
            callback(new Error("请输入备注"));
            return;
          }
          if (val.length > 100) {
            callback(new Error("备注不能超过100字"));
            return;
          }
          callback();
        },
        trigger: "blur",
      },
    ],
  },
});

const { form, rules, originalAttachments } = toRefs(data);

watch(
  form,
  (val) => {
    emit("update:modelValue", {
      ...props.modelValue,
      ...val,
      reportingAttachment: normalizeUploadFiles(val.reportingAttachment || []),
    });
  },
  { deep: true }
);

function validate() {
  return new Promise((resolve) => {
    // 选择"否"(needDeposit === 1)时需要验证特殊报备附件
    // 选择"是"(needDeposit === 0)时不需要验证特殊报备附件，但需要验证其他保证金字段
    depositRef.value.validate((valid) => {
      resolve(valid);
    });
  });
}

function getForm() {
  return {
    ...JSON.parse(JSON.stringify(form.value)),
    reportingAttachment: normalizeUploadFiles(form.value.reportingAttachment || []),
  };
}

function setForm(payload = {}) {
  const nextPayload = { ...(payload || {}) };
  if (nextPayload.reportingAttachment || nextPayload.depositRefundVoucherFiles) {
    nextPayload.reportingAttachment = normalizeUploadFiles(
      nextPayload.reportingAttachment || nextPayload.depositRefundVoucherFiles || []
    );
  }
  Object.assign(form.value, nextPayload);
  
  // 同步更新原始附件数据
  if (payload.depositVoucherFiles) {
    originalAttachments.value.depositVoucherFiles = [...payload.depositVoucherFiles];
  }
  if (payload.depositReceiptFiles) {
    originalAttachments.value.depositReceiptFiles = [...payload.depositReceiptFiles];
  }
  const reportingAttachment =
    payload.reportingAttachment || payload.depositRefundVoucherFiles;
  if (reportingAttachment) {
    originalAttachments.value.reportingAttachment = normalizeUploadFiles(reportingAttachment);
  }
}

// 保存保证金信息前，先发起“保证金信息”校验
function saveDepositInfo() {
  return new Promise((resolve) => {
    console.log('saveDepositInfo() 被调用');
    validate().then((valid) => {
      console.log('validate() 返回结果:', valid);
      if (!valid) {
        console.log('校验失败，返回false');
        resolve(false);
        return;
      }

      console.log('校验通过，继续处理保存逻辑');

      // 1=是，0=否
      const docNeedDeposit = form.value.needDeposit === 0 ? 1 : 0;
      const teamDeposit = {
        needDeposit: docNeedDeposit,
      };
      if (docNeedDeposit === 0) {
        teamDeposit.remark = String(form.value.remark ?? "").trim();
      }

      // 只有"需要缴纳保证金"时才发起其它保证金字段校验
      if (docNeedDeposit === 1) {
        // 字段映射：表单字段 → API字段
        teamDeposit.changeSubject = form.value.changeSubject;
        teamDeposit.requiredAmount = form.value.requiredAmount;
        teamDeposit.actualAmount = form.value.actualAmount;
        teamDeposit.paySubject = form.value.paySubject;
        teamDeposit.payMethod = form.value.payMethod;
        teamDeposit.payTime = form.value.payTime;
        teamDeposit.needReceipt = form.value.needReceipt;
        teamDeposit.receiptProcessTime = form.value.receiptProcessTime;
        teamDeposit.receivedClearance = form.value.receivedClearance;
        teamDeposit.clearanceReceiveTime = form.value.clearanceReceiveTime;
      }

      // 构建附件数据
      const teamAttachments = [];

      // CustomUpload 回填结构在不同版本/时序下可能不一致：
      // - 有的直接带 fileUrl/url
      // - 有的把上传结果放在 file.response.data.url
      // 保存时统一兜底，避免 fileUrl 为空导致附件无法提交
      const getFileUrl = (file) =>
        file?.fileUrl ||
        file?.url ||
        file?.response?.data?.url ||
        file?.response?.url ||
        "";
      const getFileName = (file) =>
        file?.fileName ||
        file?.name ||
        file?.response?.data?.originalFilename ||
        file?.response?.data?.fileName ||
        file?.response?.data?.name ||
        "";
      
      // 获取机构ID（从props或其他途径）
      const teamId = props.modelValue.teamId || props.modelValue.id;
      
      // 处理保证金缴纳电子凭证 (fileType: 3)
      const currentVoucherFiles = form.value.depositVoucherFiles || [];
      const originalVoucherFiles = originalAttachments.value.depositVoucherFiles || [];
      
      // 添加当前存在的文件
      currentVoucherFiles.forEach(file => {
        teamAttachments.push({
          fileType: 3,
          fileName: getFileName(file),
          fileUrl: getFileUrl(file),
          bizId: teamId,
          delFlag: 0
        });
      });
      
      // 处理被删除的文件（存在于原始数据但不在当前数据中）
      originalVoucherFiles.forEach(originalFile => {
        const isDeleted = !currentVoucherFiles.some(currentFile => 
          (currentFile.id && currentFile.id === originalFile.id) || 
          (getFileUrl(currentFile) &&
            getFileUrl(currentFile) === getFileUrl(originalFile)) ||
          (currentFile.uid && currentFile.uid === originalFile.uid)
        );
        
        if (isDeleted) {
          teamAttachments.push({
            id: originalFile.id, // 如果有原始ID，保留它
            fileType: 3,
            fileName: getFileName(originalFile),
            fileUrl: getFileUrl(originalFile),
            bizId: teamId,
            delFlag: 1 // 标记为已删除
          });
        }
      });
      
      // 处理保证金收据 (fileType: 4)
      const currentReceiptFiles = form.value.depositReceiptFiles || [];
      const originalReceiptFiles = originalAttachments.value.depositReceiptFiles || [];
      
      // 添加当前存在的文件
      currentReceiptFiles.forEach(file => {
        teamAttachments.push({
          fileType: 4,
          fileName: getFileName(file),
          fileUrl: getFileUrl(file),
          bizId: teamId,
          delFlag: 0
        });
      });
      
      // 处理被删除的文件
      originalReceiptFiles.forEach(originalFile => {
        const isDeleted = !currentReceiptFiles.some(currentFile => 
          (currentFile.id && currentFile.id === originalFile.id) || 
          (getFileUrl(currentFile) &&
            getFileUrl(currentFile) === getFileUrl(originalFile)) ||
          (currentFile.uid && currentFile.uid === originalFile.uid)
        );
        
        if (isDeleted) {
          teamAttachments.push({
            id: originalFile.id,
            fileType: 4,
            fileName: getFileName(originalFile),
            fileUrl: getFileUrl(originalFile),
            bizId: teamId,
            delFlag: 1
          });
        }
      });
      
      // 处理保证金退还电子凭证 (fileType: 5) - 当不需要缴纳保证金时
      if (docNeedDeposit === 0) {
        const currentRefundFiles = form.value.reportingAttachment || [];
        const originalRefundFiles = originalAttachments.value.reportingAttachment || [];
        
        // 添加当前存在的文件
        currentRefundFiles.forEach(file => {
          teamAttachments.push({
            fileType: 5,
            fileName: getFileName(file),
            fileUrl: getFileUrl(file),
            bizId: teamId,
            delFlag: 0
          });
        });
        
        // 处理被删除的文件
        originalRefundFiles.forEach(originalFile => {
          const isDeleted = !currentRefundFiles.some(currentFile => 
            (currentFile.id && currentFile.id === originalFile.id) || 
            (getFileUrl(currentFile) &&
              getFileUrl(currentFile) === getFileUrl(originalFile)) ||
            (currentFile.uid && currentFile.uid === originalFile.uid)
          );
          
          if (isDeleted) {
            teamAttachments.push({
              id: originalFile.id,
              fileType: 5,
              fileName: getFileName(originalFile),
              fileUrl: getFileUrl(originalFile),
              bizId: teamId,
              delFlag: 1
            });
          }
        });
      }
      
      // 如果有附件数据，添加到请求参数中
      const requestData = { verify: 3, teamDeposit };
      if (teamAttachments.length > 0) {
        requestData.teamAttachments = teamAttachments;
      }

      verification(requestData)
        .then(() => resolve(getForm()))
        .catch(() => resolve(false));
    });
  });
}

defineExpose({
  validate,
  getForm,
  setForm,
  saveDepositInfo,
});
</script>

<style scoped>
.form-box {
  width: 1000px;
  margin: 0 auto;
}

:deep(.deposit-form .el-form-item) {
  margin-bottom: 28px;
}

/* 统一左侧输入控件宽度（以同一宽度为准） */
:deep(.deposit-left .el-input),
:deep(.deposit-left .el-select),
:deep(.deposit-left .el-date-editor) {
  width: 350px;
}
</style>

