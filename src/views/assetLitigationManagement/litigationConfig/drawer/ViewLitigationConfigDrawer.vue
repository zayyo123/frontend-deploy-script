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

function getPlaintiffDisplayName(detail = {}) {
  const companyName = detail?.companyName ? String(detail.companyName).trim() : "";
  const legalPerson = detail?.legalPerson ? String(detail.legalPerson).trim() : "";
  const plaintiffName = detail?.plaintiffName ? String(detail.plaintiffName).trim() : "";
  return companyName || legalPerson || plaintiffName || detail?.plaintiffId;
}

const leftFields = computed(() => [
  { key: "batchNum", label: "关联资产批次", value: props.detailData?.batchNum },
  { key: "packageName", label: "资产包名称", value: props.detailData?.packageName },
  { key: "plaintiffName", label: "原告", value: getPlaintiffDisplayName(props.detailData) },
  { key: "itemName", label: "项目", value: props.detailData?.itemName ?? props.detailData?.itemId },
  { key: "fileField", label: "资料目录命名字段", value: props.detailData?.fileField },
  { key: "anyou", label: "案由", value: props.detailData?.anyou },
  { key: "productDebtor", label: "债务类型", value: formatDebtorType(props.detailData?.productDebtor) },
  { key: "loanType", label: "贷款类型", value: props.detailData?.loanType },
  { key: "defendantIdcard1Filename", label: "被告身份证正面文件名", value: props.detailData?.defendantIdcard1Filename },
  { key: "defendantIdcard2Filename", label: "被告身份证反面文件名", value: props.detailData?.defendantIdcard2Filename },
  { key: "companyNoFilename", label: "被告企业营业执照文件名", value: props.detailData?.companyNoFilename },
  { key: "qisuzhuangFilename", label: "起诉状文件名", value: props.detailData?.qisuzhuangFilename },
  { key: "dizhiquerenshuFilename", label: "地址确认书文件名", value: props.detailData?.dizhiquerenshuFilename },
  { key: "shouquanweituoshuFilename", label: "授权委托书文件名", value: props.detailData?.shouquanweituoshuFilename },
  { key: "suohanFilename", label: "所函文件名", value: props.detailData?.suohanFilename },
]);

const middleFields = computed(() => [
  { key: "zhengjumuluFilename", label: "证据目录文件名", value: props.detailData?.zhengjumuluFilename },
  { key: "qitacailiaoFilename", label: "其他材料文件名", value: props.detailData?.qitacailiaoFilename },
  { key: "zhixingshenqingshuFilename", label: "执行申请书文件名", value: props.detailData?.zhixingshenqingshuFilename },
  { key: "zhixingshenqingshuDocxFilename", label: "执行依据主文docx文件名", value: props.detailData?.zhixingshenqingshuDocxFilename },
  { key: "zhixingshenqingshuDocx1Filename", label: "申请执行事项docx文件名", value: props.detailData?.zhixingshenqingshuDocx1Filename },
  { key: "zhixingshenqingshuDocxZxyjzw", label: "执行依据主文起止", value: props.detailData?.zhixingshenqingshuDocxZxyjzw },
  { key: "zhixingshenqingshuDocxSqzxsx", label: "申请执行事项起止", value: props.detailData?.zhixingshenqingshuDocxSqzxsx },
  { key: "panjueshuFilename", label: "判决书文件名", value: props.detailData?.panjueshuFilename },
  { key: "zhixingsqwtsjdlrsfzmFilename", label: "执行授权委托书及代理人身份证明", value: props.detailData?.zhixingsqwtsjdlrsfzmFilename },
  { key: "zhixingsqrsfclFilename", label: "执行申请人身份材料", value: props.detailData?.zhixingsqrsfclFilename },
  { key: "panjueshuSongdahuizhengFilename", label: "执行依据送达回证文件名", value: props.detailData?.panjueshuSongdahuizhengFilename },
  { key: "zhongcaishenqingshuFilename", label: "仲裁申请书文件名", value: props.detailData?.zhongcaishenqingshuFilename },
  { key: "bankName", label: "银行名称", value: props.detailData?.bankName },
  { key: "debtTransferDate", label: "债权转让时间", value: props.detailData?.debtTransferDate },
]);

const rightFields = computed(() => [
  { key: "debtTransferBaseDate", label: "债权转让基准日", value: props.detailData?.debtTransferBaseDate },
  { key: "debtTransferNo", label: "债权转让协议编号", value: props.detailData?.debtTransferNo },
  { key: "publicationTime", label: "登报日期", value: props.detailData?.publicationTime },
  { key: "publicationLocation", label: "登报地", value: props.detailData?.publicationLocation },
  { key: "officialWebsiteTime", label: "官网发布日期", value: props.detailData?.officialWebsiteTime },
  { key: "officialWebsiteLimit", label: "官网发布期数", value: props.detailData?.officialWebsiteLimit },
  { key: "receivingAccount", label: "收款账户", value: props.detailData?.receivingAccount },
  { key: "accountOpeningBank", label: "收款账户开户行", value: props.detailData?.accountOpeningBank },
]);

function formatDebtorType(value) {
  if (value === 0 || value === "0") return "个人";
  if (value === 1 || value === "1") return "公司";
  return value;
}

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
