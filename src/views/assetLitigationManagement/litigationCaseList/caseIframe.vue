<template>
  <div class="case-iframe-page">
    <iframe
      class="case-iframe"
      :src="iframeSrc"
      frameborder="0"
    />
  </div>
</template>

<script setup name="LitigationCaseIframe">
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const iframeSrc = computed(() => {
  const caseId = route.params.caseId;
  return `/assets/caseManage-details/caseDetails/${caseId}`;
});
</script>

<style scoped>
.case-iframe-page {
  height: calc(100vh - 84px);
  background: #fff;
}

.case-iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
