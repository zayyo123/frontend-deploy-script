<template>
  <el-drawer
    v-model="visible"
    title="查看诉讼配置"
    size="1500px"
    append-to-body
    destroy-on-close
  >
    <div class="view-drawer-body">
      <el-row :gutter="24">
        <el-col :span="8">
          <el-form label-position="right" label-width="250px" class="view-form">
            <el-form-item v-for="item in leftFields" :key="item.key" :label="item.label">
              <div class="field-value">
                {{ showText(item.value) }}
              </div>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="8">
          <el-form label-position="right" label-width="250px" class="view-form">
            <el-form-item v-for="item in middleFields" :key="item.key" :label="item.label">
              <div class="field-value">
                {{ showText(item.value) }}
              </div>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="8">
          <el-form label-position="right" label-width="250px" class="view-form">
            <el-form-item v-for="item in rightFields" :key="item.key" :label="item.label">
              <div class="field-value">
                {{ showText(item.value) }}
              </div>
            </el-form-item>
          </el-form>
        </el-col>
      </el-row>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button type="primary" @click="visible = false">确定</el-button>
      </div>
    </template>

  </el-drawer>
</template>

<script setup name="ViewLitigationConfigDrawer">
import { computed } from "vue";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  detailData: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["update:modelValue"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const leftFields = computed(() => [
  { key: "assetBatch", label: "关联资产批次", value: props.detailData?.assetBatch },
  { key: "assetPackageName", label: "资产包名称", value: props.detailData?.assetPackageName },
  { key: "plaintiffName", label: "原告", value: props.detailData?.plaintiffName },
  { key: "projectName", label: "项目", value: props.detailData?.projectName },
  { key: "catalogNamingField", label: "资料目录命名字段", value: props.detailData?.catalogNamingField },
  { key: "caseCause", label: "案由", value: props.detailData?.caseCause },
  { key: "debtType", label: "债务类型", value: props.detailData?.debtType },
  { key: "loanType", label: "贷款类型", value: props.detailData?.loanType },
  { key: "defendantIdFrontFileName", label: "被告身份证正面文件名", value: props.detailData?.defendantIdFrontFileName },
  { key: "defendantIdBackFileName", label: "被告身份证反面文件名", value: props.detailData?.defendantIdBackFileName },
  { key: "defendantBusinessLicenseFileName", label: "被告企业营业执照文件名", value: props.detailData?.defendantBusinessLicenseFileName },
  { key: "complaintFileName", label: "起诉状文件名", value: props.detailData?.complaintFileName },
  { key: "addressConfirmFileName", label: "地址确认书文件名", value: props.detailData?.addressConfirmFileName },
  { key: "authorizationLetterFileName", label: "授权委托书文件名", value: props.detailData?.authorizationLetterFileName },
  { key: "lawOfficeLetterFileName", label: "所函文件名", value: props.detailData?.lawOfficeLetterFileName },
]);

const middleFields = computed(() => [
  { key: "evidenceCatalogFileName", label: "证据目录文件名", value: props.detailData?.evidenceCatalogFileName },
  { key: "localCommitteeFileName", label: "其他材料文件名", value: props.detailData?.localCommitteeFileName },
  { key: "enforcementApplyFileName", label: "执行申请书文件名", value: props.detailData?.enforcementApplyFileName },
  { key: "enforcementBasisDocxFileName", label: "执行依据主文docx文件名", value: props.detailData?.enforcementBasisDocxFileName },
  { key: "applyExecutionDocxFileName", label: "申请执行事项docx文件名", value: props.detailData?.applyExecutionDocxFileName },
  { key: "enforcementBasisRange", label: "执行依据主文起止", value: props.detailData?.enforcementBasisRange },
  { key: "applyExecutionRange", label: "申请执行事项起止", value: props.detailData?.applyExecutionRange },
  { key: "judgmentFileName", label: "判决书文件名", value: props.detailData?.judgmentFileName },
  { key: "enforcementAuthAndAgentId", label: "执行授权委托书及代理人身份证明", value: props.detailData?.enforcementAuthAndAgentId },
  { key: "applicantIdProof", label: "执行申请人身份材料", value: props.detailData?.applicantIdProof },
  { key: "basisServiceReceiptFileName", label: "执行依据送达回证文件名", value: props.detailData?.basisServiceReceiptFileName },
  { key: "arbitrationApplyFileName", label: "仲裁申请书文件名", value: props.detailData?.arbitrationApplyFileName },
  { key: "bankName", label: "银行名称", value: props.detailData?.bankName },
  { key: "debtTransferTime", label: "债权转让时间", value: props.detailData?.debtTransferTime },
]);

const rightFields = computed(() => [
  { key: "debtTransferBaseDate", label: "债权转让基准日", value: props.detailData?.debtTransferBaseDate },
  { key: "debtTransferAgreementNo", label: "债权转让协议编号", value: props.detailData?.debtTransferAgreementNo },
  { key: "newspaperPublishDate", label: "登报日期", value: props.detailData?.newspaperPublishDate },
  { key: "newspaperLocation", label: "登报地", value: props.detailData?.newspaperLocation },
  { key: "officialSitePublishDate", label: "官网发布日期", value: props.detailData?.officialSitePublishDate },
  { key: "officialSiteIssue", label: "官网发布期数", value: props.detailData?.officialSiteIssue },
  { key: "collectionAccount", label: "收款账户", value: props.detailData?.collectionAccount },
  { key: "collectionAccountBank", label: "收款账户开户行", value: props.detailData?.collectionAccountBank },
]);

function showText(value) {
  return value ? String(value) : "-";
}
</script>

<style scoped>
.view-drawer-body {
  padding: 0 16px;
  max-height: calc(100vh - 160px);
  overflow-y: auto;
}

.field-value {
  flex: 1;
  line-height: 28px;
  color: #303133;
  font-weight: 500;
  word-break: break-all;
}

.view-form :deep(.el-form-item) {
  margin-bottom: 10px;
}

.view-form :deep(.el-form-item__label) {
  color: #303133;
  line-height: 28px;
}

.view-form :deep(.el-form-item__content) {
  line-height: 28px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
