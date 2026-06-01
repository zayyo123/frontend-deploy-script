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
                      <span class="file-name">{{ item.label || getFileName(item.file) }}</span>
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

<script setup name="ViewPlaintiffInfoDrawer">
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
  { key: "companyAbbreviation", type: "text", label: "公司简称", value: props.detailData?.companyAbbreviation },
  { key: "companyNo", type: "text", label: "营业执照", value: props.detailData?.companyNo },
  { key: "companyNoFile", type: "file", label: "营业执照文件", file: getFirstFile(props.detailData?.companyNoFile) },
  { key: "companyType", type: "text", label: "公司性质", value: props.detailData?.companyType },
  { key: "legalPosition", type: "text", label: "法人代表职位", value: props.detailData?.legalPosition },
  { key: "legalPerson", type: "text", label: "自然人/法人代表姓名", value: props.detailData?.legalPerson },
  { key: "legalPersonPhone", type: "text", label: "自然人/法人代表手机号", value: props.detailData?.legalPersonPhone },
  { key: "legalPersonIdCard", type: "text", label: "自然人/法人代表身份证", value: props.detailData?.legalPersonIdCard },
  { key: "legalPersonIdCard1File", type: "file", label: "自然人/法人代表身份证正面", file: getFirstFile(props.detailData?.legalPersonIdCard1File) },
  { key: "legalPersonIdCard2File", type: "file", label: "自然人/法人代表身份证反面", file: getFirstFile(props.detailData?.legalPersonIdCard2File) },
  { key: "legalPersonIdCardZms", type: "file", label: "法人代表身份证明书", file: getFirstFile(props.detailData?.legalPersonIdCardZms) },
  { key: "addressProvince", type: "text", label: "省份", value: props.detailData?.addressProvince },
  { key: "addressCity", type: "text", label: "城市", value: props.detailData?.addressCity },
  { key: "addressArea", type: "text", label: "区县", value: props.detailData?.addressArea },
  { key: "regAddress", type: "text", label: "详细地址", value: props.detailData?.regAddress },
]);

function getFirstFile(fileList) {
  if (!fileList) return null;
  if (Array.isArray(fileList)) return fileList[0] || null;
  return fileList;
}

function getFileName(file) {
  if (!file) return "";
  if (typeof file === "string") return file.split("/").pop() || "未命名文件";
  return file.fileName || file.name || "未命名文件";
}

function getFileUrl(file) {
  if (!file) return "";
  if (typeof file === "string") return file;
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

