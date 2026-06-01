<template>
  <div class="app-container push-and-recall-page">
    <el-tabs v-model="activeTab" class="push-recall-tabs">
      <el-tab-pane label="案件推送" name="push">
        <pushRecord v-if="activeTab === 'push'" />
      </el-tab-pane>
      <el-tab-pane label="案件撤回" name="revoke">
        <revokeRecord v-if="activeTab === 'revoke'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup name="PushAndRecall">
import pushRecord from "./table/pushRecord.vue";
import revokeRecord from "./table/revokeRecord.vue";

const route = useRoute();
const activeTab = ref("push");

function syncTabFromRoute() {
  const tab = route.query.type || route.query.tab;
  if (tab === "revoke" || tab === "push" || tab === "recall") {
    activeTab.value = tab === "recall" ? "revoke" : tab;
  } else if (!tab) {
    activeTab.value = "push";
  }
}

onMounted(syncTabFromRoute);

/** 菜单/标签页再次进入时 onMounted 不会执行，需在 activated 同步 Tab */
onActivated(syncTabFromRoute);

watch(() => route.fullPath, syncTabFromRoute, { immediate: true });
</script>

<style scoped lang="scss">
.push-and-recall-page {
  :deep(.push-recall-tabs > .el-tabs__header) {
    margin-bottom: 16px;
  }
}
</style>
