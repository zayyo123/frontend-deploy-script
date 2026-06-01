<template>
  <div class="case-iframe-page">
    <div v-if="loading" class="case-loading">链接加载中...</div>
    <div v-else-if="loadError" class="case-error">{{ loadError }}</div>
    <iframe
      v-else
      class="case-iframe"
      :src="iframeSrc"
      frameborder="0"
    />
  </div>
</template>

<script setup name="LitigationCaseIframe">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { getWithNestedUrl } from "@/api/assets/casemanage/lawsuitCase";

const route = useRoute();
const loading = ref(false);
const loadError = ref("");
const nestedUrl = ref("");

const iframeSrc = computed(() => {
  return nestedUrl.value;
});

async function loadIframeUrl(caseId) {
  const id = String(caseId || "").trim();
  if (!id) {
    loadError.value = "缺少案件ID";
    nestedUrl.value = "";
    return;
  }
  loading.value = true;
  loadError.value = "";
  try {
    const res = await getWithNestedUrl(id);
    const url = res?.msg || res?.data?.msg || res?.data || "";
    if (!url) {
      throw new Error("未获取到跳转链接");
    }
    nestedUrl.value = String(url);
  } catch (error) {
    nestedUrl.value = "";
    loadError.value = "获取案件链接失败，请稍后重试";
  } finally {
    loading.value = false;
  }
}

watch(
  () => route.params.caseId,
  (caseId) => {
    loadIframeUrl(caseId);
  },
  { immediate: true }
);
</script>

<style scoped>
.case-iframe-page {
  height: calc(100vh - 84px);
  background: #fff;
  position: relative;
}

.case-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.case-loading,
.case-error {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #606266;
  font-size: 14px;
}

.case-error {
  color: #f56c6c;
}
</style>
