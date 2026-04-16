<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="1500px"
    append-to-body
    destroy-on-close
  >
    <div class="drawer-body">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="170px"
      >
        <el-row :gutter="20">
          <el-col :span="8" class="form-col">
            <el-form-item label="关联资产批次" prop="assetBatch">
              <el-select
                v-model="form.assetBatch"
                placeholder="请选择关联资产批次"
                clearable
                filterable
                style="width: 100%"
                @change="handleAssetBatchChange"
              >
                <el-option
                  v-for="item in batchOptionsWithDisabled"
                  :key="item.batchNo"
                  :label="item.batchNo"
                  :value="item.batchNo"
                  :disabled="item.disabled"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="资产包名称" prop="assetPackageName">
              <el-input v-model="form.assetPackageName" placeholder="自动填充" readonly />
            </el-form-item>
            <el-form-item label="原告" prop="plaintiffName">
              <el-select v-model="form.plaintiffName" placeholder="请选择原告" clearable style="width: 100%">
                <el-option label="原告A" value="原告A" />
                <el-option label="原告B" value="原告B" />
              </el-select>
            </el-form-item>
            <el-form-item label="项目" prop="projectName">
              <el-select v-model="form.projectName" placeholder="请选择项目" clearable style="width: 100%">
                <el-option label="项目A" value="项目A" />
                <el-option label="项目B" value="项目B" />
              </el-select>
            </el-form-item>
            <el-form-item label="资料目录命名字段" prop="catalogNamingField">
              <el-input v-model="form.catalogNamingField" placeholder="请输入资料目录命名字段" clearable />
              <div class="field-tip">
                多个字段组合用 , 分隔。例如：资料目录 或 姓名,+,合同号，支持：公司名称，营业执照，姓名，身份证，手机号，或导入项目Excel中的自定义字段。注意：如果只有《姓名》，则只会做精准匹配。
              </div>
            </el-form-item>
            <el-form-item label="案由" prop="caseCause">
              <el-select v-model="form.caseCause" placeholder="请选择案由" clearable style="width: 100%">
                <el-option label="金融借款合同纠纷" value="金融借款合同纠纷" />
                <el-option label="信用卡纠纷" value="信用卡纠纷" />
              </el-select>
            </el-form-item>
            <el-form-item label="债务类型" prop="debtType">
              <el-select v-model="form.debtType" placeholder="请选择债务类型" clearable style="width: 100%">
                <el-option label="借款" value="借款" />
                <el-option label="信用卡" value="信用卡" />
              </el-select>
            </el-form-item>
            <el-form-item label="贷款类型" prop="loanType">
              <el-select v-model="form.loanType" placeholder="请选择贷款类型" clearable style="width: 100%">
                <el-option label="抵押贷款" value="抵押贷款" />
                <el-option label="信用贷款" value="信用贷款" />
              </el-select>
            </el-form-item>
            <el-form-item label="被告身份证正面文件名" prop="defendantIdFrontFileName">
              <el-input v-model="form.defendantIdFrontFileName" placeholder="请输入被告身份证正面文件名" clearable />
              <div class="field-tip">{姓名}身份证正面.pdf，{姓名}会被替换成被告的姓名</div>
            </el-form-item>
            <el-form-item label="被告身份证反面文件名" prop="defendantIdBackFileName">
              <el-input v-model="form.defendantIdBackFileName" placeholder="请输入被告身份证反面文件名" clearable />
              <div class="field-tip">{姓名}身份证反面.pdf，{姓名}会被替换成被告的姓名</div>
            </el-form-item>
            <el-form-item label="被告企业营业执照文件名" prop="defendantBusinessLicenseFileName">
              <el-input v-model="form.defendantBusinessLicenseFileName" placeholder="请输入被告企业营业执照文件名" clearable />
              <div class="field-tip">{公司名称}营业执照.pdf，{公司名称}会被替换成被告公司的名称</div>
            </el-form-item>
            <el-form-item label="起诉状文件名" prop="complaintFileName">
              <el-input v-model="form.complaintFileName" placeholder="请输入起诉状文件名" clearable />
              <div class="field-tip">例如：起诉状.pdf</div>
            </el-form-item>
            <el-form-item label="地址确认书文件名" prop="addressConfirmFileName">
              <el-input v-model="form.addressConfirmFileName" placeholder="请输入地址确认书文件名" clearable />
              <div class="field-tip">例如：地址确认书.pdf</div>
            </el-form-item>
            <el-form-item label="授权委托书文件名" prop="authorizationLetterFileName">
              <el-input v-model="form.authorizationLetterFileName" placeholder="请输入授权委托书文件名" clearable />
              <div class="field-tip">例如：授权委托书.pdf</div>
            </el-form-item>
            <el-form-item label="所函文件名" prop="lawOfficeLetterFileName">
              <el-input v-model="form.lawOfficeLetterFileName" placeholder="请输入所函文件名" clearable />
              <div class="field-tip">例如：所函.pdf</div>
            </el-form-item>
          </el-col>

          <el-col :span="8" class="form-col">
            <el-form-item label="证据目录文件名" prop="evidenceCatalogFileName">
              <el-input v-model="form.evidenceCatalogFileName" placeholder="请输入证据目录文件名" clearable />
              <div class="field-tip">例如：证据目录.pdf</div>
            </el-form-item>
            <el-form-item label="其他材料文件名" prop="localCommitteeFileName">
              <el-input v-model="form.localCommitteeFileName" placeholder="请输入其他材料文件名" clearable />
              <div class="field-tip">例如：退费账户确认书.pdf,网上开庭申请书.pdf,材料清单.pdf</div>
            </el-form-item>
            <el-form-item label="执行申请书文件名" prop="enforcementApplyFileName">
              <el-input v-model="form.enforcementApplyFileName" placeholder="请输入执行申请书文件名" clearable />
              <div class="field-tip">例如：执行申请书.pdf</div>
            </el-form-item>
            <el-form-item label="执行依据主文docx文件名" prop="enforcementBasisDocxFileName">
              <el-input v-model="form.enforcementBasisDocxFileName" placeholder="请输入执行依据主文docx文件名" clearable />
              <div class="field-tip">例如：执行申请书.docx</div>
            </el-form-item>
            <el-form-item label="申请执行事项docx文件名" prop="applyExecutionDocxFileName">
              <el-input v-model="form.applyExecutionDocxFileName" placeholder="请输入申请执行事项docx文件名" clearable />
              <div class="field-tip">例如：执行申请书.docx</div>
            </el-form-item>
            <el-form-item label="执行依据主文起止" prop="enforcementBasisRange">
              <el-input v-model="form.enforcementBasisRange" placeholder="请输入执行依据主文起止范围" clearable />
              <div class="field-tip">用#分割，例如：申请执行事项：#四、财产线索</div>
            </el-form-item>
            <el-form-item label="申请执行事项起止" prop="applyExecutionRange">
              <el-input v-model="form.applyExecutionRange" placeholder="请输入申请执行事项起止范围" clearable />
              <div class="field-tip">用#分割，利润：申请执行事项：#四、财产线索</div>
            </el-form-item>
            <el-form-item label="判决书文件名" prop="judgmentFileName">
              <el-input v-model="form.judgmentFileName" placeholder="请输入判决书文件名" clearable />
              <div class="field-tip">例如：判决书.pdf</div>
            </el-form-item>
            <el-form-item label="执行授权委托书及代理人身份证明" prop="enforcementAuthAndAgentId">
              <el-input v-model="form.enforcementAuthAndAgentId" placeholder="请输入执行授权委托书及代理人身份证明文件名" clearable />
              <div class="field-tip">例如：执行授权委托书.pdf（委托公司身份证明、法人授权书、法人身份证正反面）</div>
            </el-form-item>
            <el-form-item label="执行申请人身份证明" prop="applicantIdProof">
              <el-input v-model="form.applicantIdProof" placeholder="请输入执行申请人身份证明文件名" clearable />
              <div class="field-tip">例如：申请人身份证明.pdf（委托公司身份证明、法人授权书、法人身份证正反面）</div>
            </el-form-item>
            <el-form-item label="执行依据送达回证文件名" prop="basisServiceReceiptFileName">
              <el-input v-model="form.basisServiceReceiptFileName" placeholder="请输入执行依据送达回证文件名" clearable />
              <div class="field-tip">例如：送达回证.pdf</div>
            </el-form-item>
            <el-form-item label="仲裁申请书文件名" prop="arbitrationApplyFileName">
              <el-input v-model="form.arbitrationApplyFileName" placeholder="请输入仲裁申请书文件名" clearable />
              <div class="field-tip">例如：仲裁申请书.pdf</div>
            </el-form-item>
            <el-form-item label="银行名称" prop="bankName">
              <el-input v-model="form.bankName" placeholder="请输入银行名称" clearable />
              <div class="field-tip">例如：平安银行</div>
            </el-form-item>
            <el-form-item label="债权转让时间" prop="debtTransferTime">
              <el-date-picker
                v-model="form.debtTransferTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择债权转让时间"
                style="width: 100%"
                clearable
              />
              <div class="field-tip">例如：2025年1月1日</div>
            </el-form-item>
          </el-col>

          <el-col :span="8" class="form-col">
            <el-form-item label="债权转让基准日" prop="debtTransferBaseDate">
              <el-date-picker
                v-model="form.debtTransferBaseDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择债权转让基准日"
                style="width: 100%"
                clearable
              />
              <div class="field-tip">例如：2025年1月1日</div>
            </el-form-item>
            <el-form-item label="债权转让协议编号" prop="debtTransferAgreementNo">
              <el-input v-model="form.debtTransferAgreementNo" placeholder="请输入债权转让协议编号" clearable />
              <div class="field-tip">例如：xxxxxxx</div>
            </el-form-item>
            <el-form-item label="登报日期" prop="newspaperPublishDate">
              <el-date-picker
                v-model="form.newspaperPublishDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择登报日期"
                style="width: 100%"
                clearable
              />
              <div class="field-tip">例如：2025年1月1日</div>
            </el-form-item>
            <el-form-item label="登报地" prop="newspaperLocation">
              <el-input v-model="form.newspaperLocation" placeholder="请输入登报地" clearable />
              <div class="field-tip">例如：深圳晚报</div>
            </el-form-item>
            <el-form-item label="官网发布日期" prop="officialSitePublishDate">
              <el-date-picker
                v-model="form.officialSitePublishDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择官网发布日期"
                style="width: 100%"
                clearable
              />
              <div class="field-tip">例如：2025年1月1日</div>
            </el-form-item>
            <el-form-item label="官网发布期数" prop="officialSiteIssue">
              <el-input v-model="form.officialSiteIssue" placeholder="请输入官网发布期数" clearable />
              <div class="field-tip">例如：2025年05期</div>
            </el-form-item>
            <el-form-item label="收款账户" prop="collectionAccount">
              <el-input v-model="form.collectionAccount" placeholder="请输入收款账户" clearable />
              <div class="field-tip">例如：622202000000000001</div>
            </el-form-item>
            <el-form-item label="收款账户开户行" prop="collectionAccountBank">
              <el-input v-model="form.collectionAccountBank" placeholder="请输入收款账户开户行" clearable />
              <div class="field-tip">例如：工商银行北京朝阳支行</div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">
          {{ submitText }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddLitigationConfigDrawer">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: "add" },
  editData: { type: Object, default: () => ({}) },
  assetBatchOptions: { type: Array, default: () => [] },
  occupiedAssetBatches: { type: Array, default: () => [] },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const formRef = ref(null);
const saving = ref(false);
const emptyForm = {
  assetBatch: "",
  assetPackageName: "",
  plaintiffName: "",
  projectName: "",
  catalogNamingField: "",
  caseCause: "",
  debtType: "",
  loanType: "",
  defendantIdFrontFileName: "",
  defendantIdBackFileName: "",
  defendantBusinessLicenseFileName: "",
  complaintFileName: "",
  addressConfirmFileName: "",
  authorizationLetterFileName: "",
  lawOfficeLetterFileName: "",
  evidenceCatalogFileName: "",
  localCommitteeFileName: "",
  enforcementApplyFileName: "",
  enforcementBasisDocxFileName: "",
  applyExecutionDocxFileName: "",
  enforcementBasisRange: "",
  applyExecutionRange: "",
  judgmentFileName: "",
  enforcementAuthAndAgentId: "",
  applicantIdProof: "",
  basisServiceReceiptFileName: "",
  arbitrationApplyFileName: "",
  bankName: "",
  debtTransferTime: "",
  debtTransferBaseDate: "",
  debtTransferAgreementNo: "",
  newspaperPublishDate: "",
  newspaperLocation: "",
  officialSitePublishDate: "",
  officialSiteIssue: "",
  collectionAccount: "",
  collectionAccountBank: "",
};

const drawerTitle = computed(() => (props.mode === "edit" ? "编辑诉讼配置" : "新增诉讼配置"));
const submitText = computed(() => (props.mode === "edit" ? "保存修改" : "保存"));

const uploadingState = reactive({
  noop: false,
});

const form = reactive({ ...emptyForm });

const currentEditId = computed(() => props.editData?.id);

const batchOptionsWithDisabled = computed(() => {
  const occupiedMap = new Map();
  (props.occupiedAssetBatches || []).forEach((item) => {
    if (!item?.batchNo) return;
    occupiedMap.set(item.batchNo, item.configId);
  });

  return (props.assetBatchOptions || []).map((item) => {
    const occupiedBy = occupiedMap.get(item.batchNo);
    const disabled = !!occupiedBy && occupiedBy !== currentEditId.value;
    return {
      ...item,
      disabled,
    };
  });
});

function resetUploadingState() {
  Object.keys(uploadingState).forEach((key) => {
    uploadingState[key] = false;
  });
}

function syncAssetPackageNameByBatch(batchNo) {
  const matched = (props.assetBatchOptions || []).find((item) => item.batchNo === batchNo);
  form.assetPackageName = matched?.assetPackageName || "";
}

function resetFormData() {
  Object.assign(form, { ...emptyForm });
  resetUploadingState();
  formRef.value?.clearValidate?.();
}

function fillFormData(data = {}) {
  Object.assign(form, {
    ...emptyForm,
    ...data,
  });
  syncAssetPackageNameByBatch(form.assetBatch);
  resetUploadingState();
  formRef.value?.clearValidate?.();
}

function hasUploading() {
  return Object.values(uploadingState).some(Boolean);
}

function handleAssetBatchChange(value) {
  syncAssetPackageNameByBatch(value);
}

const rules = {
  assetBatch: [{ required: true, message: "请选择关联资产批次", trigger: "change" }],
  plaintiffName: [{ required: true, message: "请选择原告", trigger: "change" }],
  projectName: [{ required: true, message: "请选择项目", trigger: "change" }],
  caseCause: [{ required: true, message: "请选择案由", trigger: "change" }],
  debtType: [{ required: true, message: "请选择债务类型", trigger: "change" }],
};

watch(
  () => visible.value,
  (isOpen) => {
    if (!isOpen) return;
    if (props.mode === "edit") {
      fillFormData(props.editData || {});
      return;
    }
    resetFormData();
  }
);

function handleSave() {
  if (hasUploading()) {
    ElMessage.warning("文件上传中，请上传完成后再保存");
    return;
  }
  formRef.value?.validate?.((valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      emit("saved", { mode: props.mode, data: { ...form } });
      ElMessage.success("保存成功（演示）");
      visible.value = false;
    } finally {
      saving.value = false;
    }
  });
}
</script>

<style scoped>
.drawer-body {
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 4px 10px 0;
}

.form-col :deep(.el-form-item) {
  margin-bottom: 16px;
}

/* 防止错误提示文字被 overflow 裁掉 */
.form-col :deep(.el-form-item__error) {
  padding-top: 2px;
  white-space: nowrap;
}

.form-col :deep(.el-input__wrapper),
.form-col :deep(.el-textarea__inner),
.form-col :deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px var(--el-border-color) inset;
}

.field-tip {
  width: 100%;
  color: #909399;
  font-size: 12px;
  line-height: 18px;
  margin-top: 4px;
  white-space: normal;
  word-break: break-all;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>