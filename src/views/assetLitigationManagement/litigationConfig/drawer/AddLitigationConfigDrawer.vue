<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="1500px"
    append-to-body
    destroy-on-close
    :close-on-click-modal="!saving && !submitting"
    :close-on-press-escape="!saving && !submitting"
    :show-close="!saving && !submitting"
    @closed="handleDrawerClosed"
  >
    <div class="drawer-body" :class="{ 'is-initializing': editInitializing }" v-loading="editInitializing">
      <el-form
        v-if="!editInitializing"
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
            <el-form-item label="原告" prop="plaintiffId">
              <el-select
                v-model="form.plaintiffId"
                placeholder="请选择原告"
                clearable
                filterable
                style="width: 100%"
                @change="handlePlaintiffChange"
              >
                <el-option
                  v-for="item in plaintiffOptions"
                  :key="`${item.code}-${item.info}`"
                  :label="getPlaintiffOptionLabel(item)"
                  :value="String(item.code)"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="项目" prop="itemId">
              <el-select
                v-model="form.itemId"
                placeholder="请选择项目"
                clearable
                filterable
                style="width: 100%"
                @change="handleProjectChange"
              >
                <el-option
                  v-for="item in projectOptions"
                  :key="`${item.code}-${item.info}`"
                  :label="item.info"
                  :value="String(item.code)"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="资料目录命名字段" prop="catalogNamingField">
              <el-input v-model="form.catalogNamingField" placeholder="请输入资料目录命名字段" clearable />
              <div class="field-tip">
                多个字段组合用 , 分隔。例如：资料目录 或 姓名,+,合同号，支持：公司名称，营业执照，姓名，身份证，手机号，或导入项目Excel中的自定义字段。注意：如果只有《姓名》，则只会做精准匹配。
              </div>
            </el-form-item>
            <el-form-item label="案由" prop="anyou">
              <el-select v-model="form.anyou" placeholder="请选择案由" clearable style="width: 100%">
                <el-option
                  v-for="item in anyouOptions"
                  :key="`${item.code}-${item.info}`"
                  :label="item.info"
                  :value="item.info"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="债务类型" prop="productDebtor">
              <el-select v-model="form.productDebtor" placeholder="请选择债务类型" clearable style="width: 100%">
                <el-option
                  v-for="item in debtorTypeOptions"
                  :key="`${item.code}-${item.info}`"
                  :label="item.info"
                  :value="String(item.code)"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="贷款类型" prop="loanType">
              <el-select v-model="form.loanType" placeholder="请选择贷款类型" clearable style="width: 100%">
                <el-option
                  v-for="item in loanTypeOptions"
                  :key="`${item.code}-${item.info}`"
                  :label="item.info"
                  :value="item.info"
                />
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
        <el-button :disabled="saving || submitting" @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving || submitting" :disabled="saving || submitting" @click="handleSave">
          {{ submitText }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddLitigationConfigDrawer">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import {
  addLawsuitConfig,
  editLawsuitConfig,
  selectLawsuitConfigList,
  selectLawsuitConfigOption,
  selectLawsuitConfigOptionByType,
} from "@/api/assets/casemanage/lawsuitConfig";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: "add" },
  editData: { type: Object, default: () => ({}) },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const formRef = ref(null);
const saving = ref(false);
const submitting = ref(false);
const editInitializing = ref(false);
const emptyForm = {
  assetBatch: "",
  assetPackageName: "",
  plaintiffId: undefined,
  plaintiffName: "",
  itemId: undefined,
  itemName: "",
  catalogNamingField: "",
  anyou: "",
  productDebtor: "",
  loanType: "",
  defendantIdFrontFileName: "被告身份证正面.pdf",
  defendantIdBackFileName: "被告身份证反面.pdf",
  defendantBusinessLicenseFileName: "被告营业执照.pdf",
  complaintFileName: "起诉状.pdf",
  addressConfirmFileName: "地址确认书.pdf",
  authorizationLetterFileName: "授权委托书.pdf",
  lawOfficeLetterFileName: "所函.pdf",
  evidenceCatalogFileName: "证据目录.pdf",
  localCommitteeFileName: "退费账户确认书.pdf,网上开庭申请书.pdf,材料清单.pdf",
  enforcementApplyFileName: "执行申请书.pdf",
  enforcementBasisDocxFileName: "执行申请书.docx",
  applyExecutionDocxFileName: "执行申请书.docx",
  enforcementBasisRange: "",
  applyExecutionRange: "",
  judgmentFileName: "判决书.pdf",
  enforcementAuthAndAgentId: "",
  applicantIdProof: "",
  basisServiceReceiptFileName: "",
  arbitrationApplyFileName: "仲裁申请书.pdf",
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

const drawerTitle = computed(() => (props.mode === "edit" ? "编辑诉讼配置信息" : "新增诉讼配置信息"));
const submitText = computed(() => (props.mode === "edit" ? "保存修改" : "保存"));

const uploadingState = reactive({
  noop: false,
});

const form = reactive({ ...emptyForm });

function createNoDefaultForm() {
  const result = {};
  Object.keys(emptyForm).forEach((key) => {
    const value = emptyForm[key];
    result[key] = value === undefined || value === null ? undefined : "";
  });
  return result;
}

const currentEditId = computed(() => props.editData?.id);

const plaintiffOptions = ref([]);
const projectOptions = ref([]);
const anyouOptions = ref([]);
const debtorTypeOptions = ref([]);
const loanTypeOptions = ref([]);
const assetBatchOptions = ref([]);
const occupiedAssetBatches = ref([]);

const batchOptionsWithDisabled = computed(() => {
  const occupiedMap = new Map();
  (occupiedAssetBatches.value || []).forEach((item) => {
    if (!item?.batchNo) return;
    occupiedMap.set(item.batchNo, item.configId);
  });

  return (assetBatchOptions.value || []).map((item) => {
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
  const matched = (assetBatchOptions.value || []).find((item) => item.batchNo === batchNo);
  form.assetPackageName = matched?.assetPackageName || "";
}

function getPlaintiffOptionLabel(item = {}) {
  return item.info || "-";
}

function handlePlaintiffChange(value) {
  const matched = (plaintiffOptions.value || []).find((item) => String(item.code) === String(value));
  form.plaintiffName = matched?.info || "";
}

function handleProjectChange(value) {
  const matched = (projectOptions.value || []).find((item) => String(item.code) === String(value));
  form.itemName = matched?.info || "";
}

function normalizeOptionRows(res) {
  const rows = Array.isArray(res?.data)
    ? res.data
    : Array.isArray(res?.rows)
    ? res.rows
    : Array.isArray(res?.data?.rows)
    ? res.data.rows
    : [];
  return rows
    .map((item) => ({
      code: item?.code ?? item?.id ?? item?.value ?? "",
      info: item?.info ?? item?.label ?? item?.name ?? "",
    }))
    .filter((item) => item.code !== "" || item.info !== "");
}

function upsertOptionByCode(optionsRef, code, info) {
  if (code === undefined || code === null || String(code) === "") return;
  const idx = (optionsRef.value || []).findIndex((item) => String(item?.code) === String(code));
  if (idx > -1) {
    if (info) {
      optionsRef.value[idx] = {
        ...optionsRef.value[idx],
        info,
      };
    }
    return;
  }
  if (!info) return;
  optionsRef.value.push({
    code: String(code),
    info,
  });
}

function isInvalidOptionInfo(code, info) {
  const normalizedInfo = info === undefined || info === null ? "" : String(info).trim();
  if (!normalizedInfo) return true;
  return String(code) === normalizedInfo;
}

async function fetchOptionsByType(optionType) {
  const res = await selectLawsuitConfigOptionByType(optionType);
  return normalizeOptionRows(res);
}

async function fetchAllSelectOptions() {
  const [plaintiffRes, projectRes, anyouRes, debtorRes, loanRes] = await Promise.allSettled([
    fetchOptionsByType(1),
    fetchOptionsByType(2),
    fetchOptionsByType(3),
    fetchOptionsByType(4),
    fetchOptionsByType(5),
  ]);
  plaintiffOptions.value = plaintiffRes.status === "fulfilled" ? plaintiffRes.value : [];
  projectOptions.value = projectRes.status === "fulfilled" ? projectRes.value : [];
  anyouOptions.value = anyouRes.status === "fulfilled" ? anyouRes.value : [];
  debtorTypeOptions.value = debtorRes.status === "fulfilled" ? debtorRes.value : [];
  loanTypeOptions.value = loanRes.status === "fulfilled" ? loanRes.value : [];
}

async function fetchAssetBatchOptions() {
  try {
    const res = await selectLawsuitConfigOption();
    const rows = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.rows)
      ? res.rows
      : [];
    assetBatchOptions.value = rows
      .map((item) => ({
        batchNo: item?.batchNo ?? item?.batchNum ?? item?.code ?? "",
        assetPackageName: item?.assetPackageName ?? item?.packageName ?? item?.info ?? "",
      }))
      .filter((item) => item.batchNo);
  } catch (e) {
    assetBatchOptions.value = [];
  }
}

async function fetchOccupiedAssetBatches() {
  try {
    const res = await selectLawsuitConfigList({ pageNum: 1, pageSize: 9999 });
    const rows = Array.isArray(res?.rows)
      ? res.rows
      : Array.isArray(res?.data?.rows)
      ? res.data.rows
      : [];
    occupiedAssetBatches.value = rows
      .map((item) => ({
        batchNo: item?.batchNum ?? "",
        configId: item?.id,
      }))
      .filter((item) => item.batchNo);
  } catch (e) {
    occupiedAssetBatches.value = [];
  }
}

function applyDefaultAnyouAndDebtor() {
  // 新增默认值（以接口返回的选项为准）
  if (props.mode !== "edit") {
    // anyou 的 v-model 取的是 item.info
    if (!form.anyou) {
      const matchedAnyou = (anyouOptions.value || []).find((i) => i?.info === "信用卡纠纷");
      form.anyou = matchedAnyou?.info || "";
    }
    // productDebtor 的 v-model 取的是 String(item.code)
    if (!form.productDebtor) {
      const matchedDebtor = (debtorTypeOptions.value || []).find((i) => i?.info === "个人");
      form.productDebtor =
        matchedDebtor?.code !== undefined && matchedDebtor?.code !== null ? String(matchedDebtor.code) : "0";
    }
  }
  if (form.productDebtor !== undefined && form.productDebtor !== null && form.productDebtor !== "") {
    form.productDebtor = String(form.productDebtor);
  }
}

function resetFormData() {
  Object.assign(form, { ...emptyForm });
  resetUploadingState();
  editInitializing.value = false;
  submitting.value = false;
  formRef.value?.clearValidate?.();
}

function fillFormData(data = {}) {
  const mappedData = {
    id: data?.id,
    assetBatch: data?.batchNum ?? data?.assetBatch ?? "",
    assetPackageName: data?.packageName ?? data?.assetPackageName ?? "",
    plaintiffId:
      data?.plaintiffId === undefined || data?.plaintiffId === null ? undefined : String(data.plaintiffId),
    itemId: data?.itemId === undefined || data?.itemId === null ? undefined : String(data.itemId),
    catalogNamingField: data?.fileField ?? data?.catalogNamingField ?? "",
    anyou: data?.anyou ?? "",
    productDebtor:
      data?.productDebtor === undefined || data?.productDebtor === null
        ? ""
        : String(data.productDebtor),
    loanType: data?.loanType ?? "",
    defendantIdFrontFileName: data?.defendantIdcard1Filename ?? data?.defendantIdFrontFileName ?? "",
    defendantIdBackFileName: data?.defendantIdcard2Filename ?? data?.defendantIdBackFileName ?? "",
    defendantBusinessLicenseFileName:
      data?.companyNoFilename ?? data?.defendantBusinessLicenseFileName ?? "",
    complaintFileName: data?.qisuzhuangFilename ?? data?.complaintFileName ?? "",
    addressConfirmFileName: data?.dizhiquerenshuFilename ?? data?.addressConfirmFileName ?? "",
    authorizationLetterFileName:
      data?.shouquanweituoshuFilename ?? data?.authorizationLetterFileName ?? "",
    lawOfficeLetterFileName: data?.suohanFilename ?? data?.lawOfficeLetterFileName ?? "",
    evidenceCatalogFileName: data?.zhengjumuluFilename ?? data?.evidenceCatalogFileName ?? "",
    localCommitteeFileName: data?.qitacailiaoFilename ?? data?.localCommitteeFileName ?? "",
    enforcementApplyFileName: data?.zhixingshenqingshuFilename ?? data?.enforcementApplyFileName ?? "",
    enforcementBasisDocxFileName:
      data?.zhixingshenqingshuDocxFilename ?? data?.enforcementBasisDocxFileName ?? "",
    applyExecutionDocxFileName:
      data?.zhixingshenqingshuDocx1Filename ?? data?.applyExecutionDocxFileName ?? "",
    enforcementBasisRange: data?.zhixingshenqingshuDocxZxyjzw ?? data?.enforcementBasisRange ?? "",
    applyExecutionRange: data?.zhixingshenqingshuDocxSqzxsx ?? data?.applyExecutionRange ?? "",
    judgmentFileName: data?.panjueshuFilename ?? data?.judgmentFileName ?? "",
    enforcementAuthAndAgentId:
      data?.zhixingsqwtsjdlrsfzmFilename ?? data?.enforcementAuthAndAgentId ?? "",
    applicantIdProof: data?.zhixingsqrsfclFilename ?? data?.applicantIdProof ?? "",
    basisServiceReceiptFileName:
      data?.panjueshuSongdahuizhengFilename ?? data?.basisServiceReceiptFileName ?? "",
    arbitrationApplyFileName: data?.zhongcaishenqingshuFilename ?? data?.arbitrationApplyFileName ?? "",
    bankName: data?.bankName ?? "",
    debtTransferTime: data?.debtTransferDate ?? data?.debtTransferTime ?? "",
    debtTransferBaseDate: data?.debtTransferBaseDate ?? "",
    debtTransferAgreementNo: data?.debtTransferNo ?? data?.debtTransferAgreementNo ?? "",
    newspaperPublishDate: data?.publicationTime ?? data?.newspaperPublishDate ?? "",
    newspaperLocation: data?.publicationLocation ?? data?.newspaperLocation ?? "",
    officialSitePublishDate: data?.officialWebsiteTime ?? data?.officialSitePublishDate ?? "",
    officialSiteIssue: data?.officialWebsiteLimit ?? data?.officialSiteIssue ?? "",
    collectionAccount: data?.receivingAccount ?? data?.collectionAccount ?? "",
    collectionAccountBank: data?.accountOpeningBank ?? data?.collectionAccountBank ?? "",
    itemName: data?.itemName ?? "",
    plaintiffName: data?.companyName ?? data?.legalPerson ?? data?.plaintiffName ?? "",
  };

  Object.assign(form, {
    ...createNoDefaultForm(),
    ...mappedData,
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

function handleDrawerClosed() {
  resetFormData();
}

const rules = {
  assetBatch: [{ required: true, message: "请选择关联资产批次", trigger: "blur" }],
  plaintiffId: [{ required: true, message: "请选择原告", trigger: "blur" }],
  itemId: [{ required: true, message: "请选择项目", trigger: "blur" }],
  anyou: [{ required: true, message: "请选择案由", trigger: "blur" }],
  productDebtor: [{ required: true, message: "请选择债务类型", trigger: "blur" }],
  loanType: [{ required: true, message: "请选择贷款类型", trigger: "blur" }],
};

watch(
  () => visible.value,
  async (isOpen) => {
    if (!isOpen) return;
    if (props.mode === "edit") {
      editInitializing.value = true;
      Object.assign(form, createNoDefaultForm());
      try {
        const results = await Promise.allSettled([
          fetchAllSelectOptions(),
          fetchAssetBatchOptions(),
          fetchOccupiedAssetBatches(),
        ]);
        if (results.some((item) => item.status === "rejected")) {
          ElMessage.warning("部分编辑数据加载失败，请稍后重试");
        }
        fillFormData(props.editData || {});
        if (form.plaintiffId) {
          const plaintiffMatched = (plaintiffOptions.value || []).find(
            (item) => String(item?.code) === String(form.plaintiffId)
          );
          const plaintiffFallbackInfo =
            props.editData?.companyName || props.editData?.legalPerson || props.editData?.plaintiffName || "";
          const plaintiffInfo = isInvalidOptionInfo(form.plaintiffId, plaintiffMatched?.info)
            ? plaintiffFallbackInfo
            : plaintiffMatched?.info;
          upsertOptionByCode(plaintiffOptions, form.plaintiffId, plaintiffInfo);
        }
        if (form.itemId) {
          const projectMatched = (projectOptions.value || []).find(
            (item) => String(item?.code) === String(form.itemId)
          );
          const projectFallbackInfo = props.editData?.itemName || "";
          const projectInfo = isInvalidOptionInfo(form.itemId, projectMatched?.info)
            ? projectFallbackInfo
            : projectMatched?.info;
          upsertOptionByCode(projectOptions, form.itemId, projectInfo);
        }
        if (form.plaintiffId) handlePlaintiffChange(form.plaintiffId);
        if (form.itemId) handleProjectChange(form.itemId);
        applyDefaultAnyouAndDebtor();
      } finally {
        editInitializing.value = false;
      }
      return;
    }
    await Promise.allSettled([fetchAllSelectOptions(), fetchAssetBatchOptions(), fetchOccupiedAssetBatches()]);
    resetFormData();
    applyDefaultAnyouAndDebtor();
  }
);

function handleSave() {
  if (saving.value || submitting.value) return;
  if (hasUploading()) {
    ElMessage.warning("文件上传中，请上传完成后再保存");
    return;
  }
  submitting.value = true;
  formRef.value?.validate?.((valid) => {
    if (!valid) {
      submitting.value = false;
      return;
    }
    saving.value = true;
    const payload = {
      id: props.mode === "edit" ? props.editData?.id ?? form.id : undefined,
      batchNum: form.assetBatch || "",
      packageName: form.assetPackageName || "",
      itemId: form.itemId,
      plaintiffId: form.plaintiffId,
      fileField: form.catalogNamingField || "",
      anyou: form.anyou || "",
      productDebtor: form.productDebtor,
      loanType: form.loanType || "",
      defendantIdcard1Filename: form.defendantIdFrontFileName || "",
      defendantIdcard2Filename: form.defendantIdBackFileName || "",
      companyNoFilename: form.defendantBusinessLicenseFileName || "",
      qisuzhuangFilename: form.complaintFileName || "",
      dizhiquerenshuFilename: form.addressConfirmFileName || "",
      shouquanweituoshuFilename: form.authorizationLetterFileName || "",
      suohanFilename: form.lawOfficeLetterFileName || "",
      zhengjumuluFilename: form.evidenceCatalogFileName || "",
      qitacailiaoFilename: form.localCommitteeFileName || "",
      zhixingshenqingshuFilename: form.enforcementApplyFileName || "",
      zhixingshenqingshuDocxFilename: form.enforcementBasisDocxFileName || "",
      zhixingshenqingshuDocx1Filename: form.applyExecutionDocxFileName || "",
      zhixingshenqingshuDocxZxyjzw: form.enforcementBasisRange || "",
      zhixingshenqingshuDocxSqzxsx: form.applyExecutionRange || "",
      panjueshuFilename: form.judgmentFileName || "",
      zhixingsqwtsjdlrsfzmFilename: form.enforcementAuthAndAgentId || "",
      zhixingsqrsfclFilename: form.applicantIdProof || "",
      panjueshuSongdahuizhengFilename: form.basisServiceReceiptFileName || "",
      zhongcaishenqingshuFilename: form.arbitrationApplyFileName || "",
      bankName: form.bankName || "",
      debtTransferDate: form.debtTransferTime || "",
      debtTransferBaseDate: form.debtTransferBaseDate || "",
      debtTransferNo: form.debtTransferAgreementNo || "",
      publicationTime: form.newspaperPublishDate || "",
      publicationLocation: form.newspaperLocation || "",
      officialWebsiteTime: form.officialSitePublishDate || "",
      officialWebsiteLimit: form.officialSiteIssue || "",
      receivingAccount: form.collectionAccount || "",
      accountOpeningBank: form.collectionAccountBank || "",
      itemName: form.itemName || "",
    };
    const api = props.mode === "edit" ? editLawsuitConfig : addLawsuitConfig;
    api(payload)
      .then(() => {
        emit("saved", { mode: props.mode, data: { ...form } });
        ElMessage.success("保存成功");
        visible.value = false;
      })
      .finally(() => {
        saving.value = false;
        submitting.value = false;
      });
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

.drawer-body.is-initializing {
  min-height: 380px;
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