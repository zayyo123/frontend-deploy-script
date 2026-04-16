<template>
  <el-drawer
    v-model="visible"
    title="查看原告信息"
    size="980px"
    append-to-body
    destroy-on-close
  >
    <div class="view-drawer-body">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form label-position="right" label-width="250px" class="view-form">
            <el-form-item v-for="item in displayFields" :key="item.key" :label="item.label">
              <div class="field-value">
                <template v-if="item.type === 'file'">
                  <template v-if="item.file">
                    <div class="file-preview-line">
                      <span class="file-name">{{ getFileName(item.file) }}</span>
                      <el-button link type="primary" @click="openPdfPreview(item.label, item.file)">
                        预览文件
                      </el-button>
                    </div>
                  </template>
                  <template v-else>-</template>
                </template>
                <template v-else>{{ showText(item.value) }}</template>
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

    <PdfPreviewDrawer
      v-model="previewOpen"
      :title="previewTitle"
      :url="previewUrl"
    />
  </el-drawer>
</template>

<script setup name="ViewLitigationTemplateDrawer">
import { computed, ref } from "vue";
import PdfPreviewDrawer from "./PdfPreviewDrawer.vue";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  detailData: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["update:modelValue"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const previewOpen = ref(false);
const previewTitle = ref("");
const previewUrl = ref("");

const displayFields = computed(() => [
  { key: "companyName", type: "text", label: "公司名称", value: props.detailData?.companyName },
  { key: "companyShortName", type: "text", label: "公司简称", value: props.detailData?.companyShortName },
  { key: "businessLicenseNo", type: "text", label: "营业执照", value: props.detailData?.businessLicenseNo },
  { key: "businessLicenseFiles", type: "file", label: "营业执照文件", file: getFirstFile(props.detailData?.businessLicenseFiles) },
  { key: "companyNature", type: "text", label: "公司性质", value: props.detailData?.companyNature },
  { key: "legalPosition", type: "text", label: "法人代表职位", value: props.detailData?.legalPosition || props.detailData?.position },
  { key: "legalName", type: "text", label: "自然人/法人代表姓名", value: props.detailData?.legalName },
  { key: "legalPhone", type: "text", label: "自然人/法人代表手机号", value: props.detailData?.legalPhone || props.detailData?.phone },
  { key: "legalIdNo", type: "text", label: "自然人/法人代表身份证", value: props.detailData?.legalIdNo || props.detailData?.idNumber },
  { key: "legalIdFrontFiles", type: "file", label: "自然人/法人代表身份证正面", file: getFirstFile(props.detailData?.legalIdFrontFiles) },
  { key: "legalIdBackFiles", type: "file", label: "自然人/法人代表身份证反面", file: getFirstFile(props.detailData?.legalIdBackFiles) },
  { key: "legalIdProofFiles", type: "file", label: "法人代表身份证明书", file: getFirstFile(props.detailData?.legalIdProofFiles) },
  { key: "province", type: "text", label: "省份", value: props.detailData?.province },
  { key: "city", type: "text", label: "城市", value: props.detailData?.city },
  { key: "district", type: "text", label: "区县", value: props.detailData?.district },
  { key: "detailAddress", type: "text", label: "详细地址", value: props.detailData?.detailAddress },
]);

function getFirstFile(fileList) {
  if (!fileList) return null;
  if (Array.isArray(fileList)) return fileList[0] || null;
  return fileList;
}

function getFileName(file) {
  if (!file) return "";
  return file.fileName || file.name || "未命名文件";
}

function getFileUrl(file) {
  if (!file) return "";
  return file.fileUrl || file.url || "";
}

function showText(value) {
  return value ? String(value) : "-";
}

function openPdfPreview(label, file) {
  const url = getFileUrl(file);
  if (!url) return;
  previewTitle.value = `${label}文件预览`;
  previewUrl.value = url;
  previewOpen.value = true;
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
  line-height: 32px;
  color: #303133;
  font-weight: 600;
  word-break: break-all;
}

.view-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.view-form :deep(.el-form-item__label) {
  color: #303133;
  line-height: 32px;
}

.view-form :deep(.el-form-item__content) {
  line-height: 32px;
}

.file-preview-line {
  background: #f5f7fa;
  border-radius: 4px;
  min-height: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
}

.file-name {
  color: #606266;
  margin-right: 12px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
