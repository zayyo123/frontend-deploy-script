<template>
  <el-drawer
    v-model="visible"
    :title="title || 'PDF预览'"
    size="70%"
    append-to-body
    destroy-on-close
  >
    <div class="pdf-preview-content" v-loading="loading">
      <viewPdf
        v-if="currentUrl"
        :key="currentUrl"
        :pdfSrc="currentUrl"
        :total="totalPages"
      />
      <el-empty v-else description="暂无可预览文件" />
    </div>
  </el-drawer>
</template>

<script setup name="PdfPreviewDrawer">
import { computed, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
import viewPdf from "@/components/viewPdf/index.vue";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: "" },
  url: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const loading = ref(false);
const totalPages = ref(1);

const currentUrl = computed(() => props.url || "");

watch(
  [() => visible.value, () => currentUrl.value],
  async ([isOpen, url]) => {
    if (!isOpen || !url) {
      totalPages.value = 1;
      return;
    }
    await detectPdfPages(url);
  },
  { immediate: true }
);

async function detectPdfPages(url) {
  loading.value = true;
  try {
    const task = pdfjsLib.getDocument({ url });
    const pdfDoc = await task.promise;
    totalPages.value = Number(pdfDoc?.numPages) || 1;
  } catch (error) {
    totalPages.value = 1;
    console.warn("PDF页数识别失败:", error);
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.pdf-preview-content {
  height: 100%;
  overflow: auto;
  background: #f5f7fa;
  padding: 12px;
}
</style>
