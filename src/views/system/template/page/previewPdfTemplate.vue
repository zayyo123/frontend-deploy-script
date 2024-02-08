<template>
  <div class="pdf" v-if="props.pdfSrc && props.pdfSrc.length > 0">
    <div
      :class="props.total > 1 ? 'pdf-box' : ''"
      v-for="item in getTotalList(state.numPages)"
      :key="item"
    >
      <VuePdfEmbed
        :source="state.source"
        style="font-weight: 700"
        :page="item"
        :key="props.previewPdfKey"
      ></VuePdfEmbed>
    </div>
  </div>
</template>
<script setup name="PreviewPdf">
import VuePdfEmbed from "vue-pdf-embed";

const { proxy } = getCurrentInstance();
const props = defineProps({
  pdfSrc: {
    type: String,
    default: "",
  },
  total: {
    type: Number,
    default: 1,
  },
  previewPdfKey: {
    type: String,
    default: "PreviewPdf",
  },
});

const state = reactive({
  source: props.pdfSrc,
  pageNum: 1,
  scale: 1.5, // 缩放比例
  numPages: props.total || 1, // 总页数
});

function scaleFun(index) {
  // 缩放
  let scale = state.value.scale;
  return `transform:scale(${scale})`;
}

function getTotalList() {
  let totalList = [];
  let num = state.numPages;
  console.log(state.numPages);
  for (var i = 1; i <= num; i++) {
    totalList.push(i);
  }
  console.log(totalList);
  return totalList;
}

function zoomA() {
  state.value.scale += 0.1;
}

function zoomB() {
  state.value.scale -= 0.1;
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
