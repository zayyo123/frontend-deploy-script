<template>
  <div class="pdf" v-if="props.pdfSrc && props.pdfSrc.length > 0">
    <div
      :class="state.numPages > 1 ? 'pdf-box' : ''"
      v-for="item in getTotalList(state.numPages)"
      :key="item + '-' + state.source"
    >
      <VuePdf
        :src="state.source"
        :page="item"
        style="font-weight: 700"
        @error="handlePdfError"
      />
    </div>
  </div>
</template>
<script setup name="PreviewPdf">
import { VuePdf, createLoadingTask } from "vue3-pdfjs";

const { proxy } = getCurrentInstance();
const props = defineProps({
  pdfSrc: {
    type: String,
    default: "",
  },
  /** 可选：在未能从 PDF 解析出页数时作为回退（如接口已返回总页数） */
  total: {
    type: Number,
    default: 1,
  },
});
const state = reactive({
  source: props.pdfSrc,
  pageNum: 1,
  scale: 1.5, // 缩放比例
  numPages: props.total || 1, // 总页数（加载完成后以 PDF 实际页数为准）
});

let resolveSeq = 0;

function applyPdfPageCount(src) {
  if (!src || !String(src).length) {
    state.numPages = 1;
    return;
  }
  const seq = ++resolveSeq;
  createLoadingTask(src)
    .promise.then((pdf) => {
      if (seq !== resolveSeq) return;
      const n = Number(pdf?.numPages);
      state.numPages = Number.isFinite(n) && n > 0 ? n : props.total || 1;
    })
    .catch(() => {
      if (seq !== resolveSeq) return;
      state.numPages = props.total || 1;
    });
}

// 监听 pdfSrc 变化：更新 source，并从 PDF 元数据解析真实总页数（多页凭证只传 total=1 时也能全部展示）
watch(
  () => props.pdfSrc,
  (newSrc) => {
    if (newSrc && newSrc.length > 0) {
      state.source = newSrc;
      state.numPages = Math.max(1, props.total || 1);
      applyPdfPageCount(newSrc);
    } else {
      resolveSeq++;
      state.numPages = 1;
    }
  },
  { immediate: true },
);

function scaleFun(index) {
  // 缩放
  let scale = state.value.scale;
  return `transform:scale(${scale})`;
}

function getTotalList() {
  let totalList = [];
  let num = state.numPages;
  for (var i = 1; i <= num; i++) {
    totalList.push(i);
  }
  return totalList;
}

function zoomA() {
  state.value.scale += 0.1;
}

function zoomB() {
  state.value.scale -= 0.1;
}

// 处理PDF错误
function handlePdfError(error) {
  console.warn('PDF渲染错误:', error);
  // 忽略linkService相关错误，这些通常不影响PDF显示
  if (error && error.message && error.message.includes('linkService')) {
    return;
  }
  // 其他错误可以在这里处理
}
</script>
<style lang="scss" scoped>
.textLayer {
  span {
    font-weight: 700;
  }
}
.pdf-box {
  border-bottom: 1px solid #333;
}
</style>
