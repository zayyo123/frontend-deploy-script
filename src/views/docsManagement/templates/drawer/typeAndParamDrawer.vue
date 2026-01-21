<template>
  <el-drawer
    v-model="drawerVisible"
    title="类型与参数设置"
    direction="rtl"
    size="80%"
  >
    <div class="drawer-content">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="类型设置" name="0">
          <typeSet v-if="activeTab === '0'" :activeTab="activeTab" />
        </el-tab-pane>
        <el-tab-pane label="参数设置" name="1">
          <paramSet v-if="activeTab === '1'" :activeTab="activeTab" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-drawer>
</template>

<script setup name="TypeAndParamDrawer">
import typeSet from "../page/typeSet.vue";
import paramSet from "../page/paramSet.vue";

// 抽屉显示状态
const drawerVisible = ref(false);
// 当前激活的标签页
const activeTab = ref("0");

// 打开抽屉
function openDrawer() {
  drawerVisible.value = true;
  activeTab.value = "0"; // 默认显示类型设置
}

// 暴露方法给父组件调用
defineExpose({
  openDrawer,
});
</script>

<style scoped>
.drawer-content {
  padding: 0px 20px 0px 20px;
}

:deep(.el-tabs__content) {
  min-height: 600px;
}
</style>
