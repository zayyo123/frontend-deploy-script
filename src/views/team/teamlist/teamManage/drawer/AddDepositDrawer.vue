<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="900px"
    append-to-body
    destroy-on-close
  >
    <div class="drawer-body">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="170px"
        class="deposit-form"
      >
        <el-row :gutter="20">
          <el-col :span="10" class="deposit-left">
            <el-form-item label="机构名称">
              <el-input v-model="form.teamName" disabled />
            </el-form-item>
            <el-form-item label="是否需要缴纳保证金" prop="needDeposit">
              <el-radio-group v-model="form.needDeposit">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="form.needDeposit === 0" label="备注" prop="remark" required>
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
              v-if="form.needDeposit === 0"
              label="特殊报备附件"
              prop="reportingAttachment"
            >
              <CustomUpload
                v-model="form.reportingAttachment"
                :multiple="true"
                :limit="99"
                @uploading-change="(uploading) => setUploaderUploading('reportingAttachment', uploading)"
              />
            </el-form-item>

            <template v-if="form.needDeposit === 1">
              <el-form-item label="是否更换主体" prop="isMainSubject">
                <el-select
                  v-model="form.isMainSubject"
                  placeholder="请选择是否更换主体"
                >
                  <el-option :value="1" label="是" />
                  <el-option :value="0" label="否" />
                </el-select>
              </el-form-item>
              <el-form-item label="要求保证金金额" prop="requiredAmount">
                <el-input
                  v-model="form.requiredAmount"
                  placeholder="请输入要求保证金金额"
                  @input="form.requiredAmount = form.requiredAmount.replace(/[^0-9.]/g, '')"
                >
                  <template #append>元</template>
                </el-input>
              </el-form-item>
              <el-form-item label="实际缴纳的保证金金额" prop="actualAmount">
                <el-input
                  v-model="form.actualAmount"
                  placeholder="请输入实际缴纳的保证金金额"
                  @input="form.actualAmount = form.actualAmount.replace(/[^0-9.]/g, '')"
                >
                  <template #append>元</template>
                </el-input>
              </el-form-item>
              <el-form-item label="保证金缴纳主体" prop="depositSubject">
                <el-input
                  v-model="form.depositSubject"
                  placeholder="请输入金缴纳主体"
                />
              </el-form-item>
              <el-form-item label="保证金缴纳方式" prop="depositMethod">
                <el-input
                  v-model="form.depositMethod"
                  placeholder="请输入保证金缴纳方式"
                />
              </el-form-item>
              <el-form-item label="保证金缴纳的时间" prop="depositDate">
                <el-date-picker
                  v-model="form.depositDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="请选择时间"
                />
              </el-form-item>
              <el-form-item label="保证金是否开收据" prop="depositNeedReceipt">
                <el-select
                  v-model="form.depositNeedReceipt"
                  placeholder="请选择保证金是否开收据"
                >
                  <el-option :value="1" label="是" />
                  <el-option :value="0" label="否" />
                </el-select>
              </el-form-item>
              <el-form-item label="收据流程时间" prop="depositReceiptProcessDate">
                <el-date-picker
                  v-model="form.depositReceiptProcessDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="请选择时间"
                />
              </el-form-item>
              <el-form-item
                label="是否收到委托账号信息清理书"
                prop="receivedAccountCleanupDoc"
              >
                <el-select
                  v-model="form.receivedAccountCleanupDoc"
                  placeholder="请选择是否收到委托账号信息清理书"
                >
                  <el-option :value="1" label="是" />
                  <el-option :value="0" label="否" />
                </el-select>
              </el-form-item>
              <el-form-item
                label="收到委托账号信息清理书时间"
                prop="receivedAccountCleanupDocDate"
              >
                <el-date-picker
                  v-model="form.receivedAccountCleanupDocDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="请选择时间"
                />
              </el-form-item>
            </template>
          </el-col>

          <el-col :span="10">
            <template v-if="form.needDeposit === 1">
              <el-form-item label="保证金缴纳的电子凭证">
                <CustomUpload
                  v-model="form.depositVoucherFiles"
                  :multiple="true"
                  :limit="99"
                  @uploading-change="(uploading) => setUploaderUploading('depositVoucher', uploading)"
                />
              </el-form-item>
              <el-form-item label="保证金收据">
                <CustomUpload
                  v-model="form.depositReceiptFiles"
                  :multiple="true"
                  :limit="99"
                  @uploading-change="(uploading) => setUploaderUploading('depositReceipt', uploading)"
                />
              </el-form-item>
            </template>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="saving"
          @click="handleSave"
        >
          保存
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddDepositDrawer">
import { computed, reactive, ref, watch } from "vue";
import CustomUpload from "@/components/CustomUpload/index.vue";
import { ElMessage } from "element-plus";
import { addTeamDeposit, updateTeamDeposit } from "@/api/team/deposit";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  teamId: { type: [String, Number], default: undefined },
  teamName: { type: String, default: "" },
  record: { type: Object, default: null },
});

const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const formRef = ref();
const saving = ref(false);
const uploaderUploading = reactive({
  reportingAttachment: false,
  depositVoucher: false,
  depositReceipt: false,
});
const hasUploadingFiles = computed(
  () =>
    uploaderUploading.reportingAttachment ||
    uploaderUploading.depositVoucher ||
    uploaderUploading.depositReceipt
);

const form = reactive({
  id: undefined,
  teamName: props.teamName,
  needDeposit: 1,
  isMainSubject: undefined,
  requiredAmount: "",
  actualAmount: "",
  depositSubject: "",
  depositMethod: "",
  depositDate: "",
  depositNeedReceipt: undefined,
  depositReceiptProcessDate: "",
  receivedAccountCleanupDoc: undefined,
  receivedAccountCleanupDocDate: "",
  depositVoucherFiles: [],
  depositReceiptFiles: [],
  reportingAttachment: [],
  remark: "",
});

const drawerTitle = computed(() =>
  props.record ? "编辑保证金信息" : "添加保证金信息"
);

function normalizeUploadFiles(files) {
  // CustomUpload 展示依赖 name/url/status，后端多为 fileName/fileUrl
  return (files || []).map((file, idx) => {
    const uid = file?.uid ?? file?.id ?? `${Date.now()}_${idx}`;
    const fileUrl = file?.fileUrl ?? file?.url ?? "";
    const fileName = file?.fileName ?? file?.name ?? "";
    return {
      ...file,
      uid,
      url: fileUrl,
      name: fileName,
      status: file?.status ?? "success",
      fileUrl: fileUrl,
      fileName: fileName,
    };
  });
}

watch(
  () => props.teamName,
  (v) => {
    form.teamName = v;
  }
);

watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      saving.value = false;
      uploaderUploading.reportingAttachment = false;
      uploaderUploading.depositVoucher = false;
      uploaderUploading.depositReceipt = false;
      form.id = props.record?.id;
      form.teamName = props.record?.teamName ?? props.teamName;
      form.needDeposit = props.record?.needDeposit ?? 1;
      form.isMainSubject = props.record?.isMainSubject;
      form.requiredAmount = props.record?.requiredAmount ?? "";
      form.actualAmount = props.record?.actualAmount ?? "";
      form.depositSubject = props.record?.depositSubject ?? "";
      form.depositMethod = props.record?.depositMethod ?? "";
      form.depositDate = props.record?.depositDate ?? "";
      form.depositNeedReceipt = props.record?.depositNeedReceipt;
      form.depositReceiptProcessDate = props.record?.depositReceiptProcessDate ?? "";
      form.receivedAccountCleanupDoc = props.record?.receivedAccountCleanupDoc;
      form.receivedAccountCleanupDocDate = props.record?.receivedAccountCleanupDocDate ?? "";
      form.depositVoucherFiles = normalizeUploadFiles(
        props.record?.depositVoucherFiles ?? []
      );
      form.depositReceiptFiles = normalizeUploadFiles(
        props.record?.depositReceiptFiles ?? []
      );
      form.reportingAttachment = normalizeUploadFiles(
        props.record?.reportingAttachment ?? props.record?.depositRefundVoucherFiles ?? []
      );
      form.remark = props.record?.remark ?? props.record?.notes ?? "";
    }
  }
);

function setUploaderUploading(key, uploading) {
  uploaderUploading[key] = !!uploading;
}

const rules = {
  actualAmount: [
    { required: true, message: "请输入实际缴纳的保证金金额", trigger: "blur" },
  ],
  depositDate: [
    { required: true, message: "请选择保证金缴纳时间", trigger: "change" },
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
      validator: (rule, value, callback) => {
        if (form.needDeposit !== 0) {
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
};

function buildAttachment(files, fileType, bizId) {
  return (files || []).map((file) => ({
    ...(bizId ? { bizId } : {}),
    fileType,
    // CustomUpload 不同版本/时序下回填字段可能存在差异，保存时统一兜底
    fileName:
      file?.fileName ||
      file?.name ||
      file?.response?.data?.originalFilename ||
      file?.response?.data?.fileName ||
      file?.response?.data?.name ||
      "",
    fileUrl:
      file?.fileUrl ||
      file?.url ||
      file?.response?.data?.url ||
      file?.response?.url ||
      "",
  }));
}

function handleSave() {
  if (hasUploadingFiles.value) {
    ElMessage.warning("文件上传中，请上传完成后再保存");
    return;
  }
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      const currentTeamId =
        props.record?.teamId ?? (props.teamId ? Number(props.teamId) : undefined);
      if (!currentTeamId) {
        ElMessage.error("缺少机构ID，无法保存保证金信息");
        return;
      }
      const needDeposit = Number(form.needDeposit);
      // 按是否需要保证金分支组装，避免隐藏表单字段/附件残留导致误传
      let teamDeposit = {
        id: form.id,
        teamId: currentTeamId,
        needDeposit: form.needDeposit,
      };
      let teamAttachments = [];
      if (needDeposit === 0) {
        // 否：只提交特殊报备附件（teamAttachments fileType=5）
        teamDeposit = {
          id: form.id,
          teamId: currentTeamId,
          needDeposit: form.needDeposit,
          remark: String(form.remark ?? "").trim(),
        };
        teamAttachments = [...buildAttachment(form.reportingAttachment, 5, form.id)];
      } else {
        // 是：只提交保证金凭证/收据（teamAttachments fileType=3/4）
        teamDeposit = {
          ...teamDeposit,
          changeSubject: form.isMainSubject,
          requiredAmount: form.requiredAmount,
          actualAmount: form.actualAmount,
          paySubject: form.depositSubject,
          payMethod: form.depositMethod,
          payTime: form.depositDate,
          needReceipt: form.depositNeedReceipt,
          receiptProcessTime: form.depositReceiptProcessDate,
          receivedClearance: form.receivedAccountCleanupDoc,
          clearanceReceiveTime: form.receivedAccountCleanupDocDate,
        };
        teamAttachments = [
          ...buildAttachment(form.depositVoucherFiles, 3, form.id),
          ...buildAttachment(form.depositReceiptFiles, 4, form.id),
        ];
      }
      const payload = { teamDeposit, teamAttachments };
      if (form.id) {
        await updateTeamDeposit(payload);
      } else {
        await addTeamDeposit(payload);
      }
      ElMessage.success("保存成功");
      emit("saved");
      visible.value = false;
    } finally {
      saving.value = false;
    }
  });
}
</script>

<style scoped>
.drawer-body {
  padding-right: 8px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.deposit-left .el-input),
:deep(.deposit-left .el-select),
:deep(.deposit-left .el-date-editor) {
  width: 350px;
}

:deep(.deposit-form .el-form-item) {
  margin-bottom: 28px;
}
</style>

