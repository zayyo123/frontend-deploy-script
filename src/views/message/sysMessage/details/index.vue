<template>
  <div class="app-container" v-loading="loading">
    <el-row class="mb8">
      <el-col :span="1.5">
        <el-button plain @click="toBack">返回列表</el-button>
      </el-col>
    </el-row>
    <div class="warp">
      <div class="title-warp pb5">
        <h2 class="text-center">{{ dataContent.noticeTitle }}</h2>
        <div class="text-center mesg-time">
          <span>发布日期：</span>
          <span>{{ dataContent.createTime }}</span>
          <span class="ml10">已阅数量：</span>
          <span>{{ proxy.formatAmountWithComma(dataContent.readingVolume || 0) }}</span>
        </div>
      </div>
      <div class="content" v-html="dataContent.noticeContent"></div>
    </div>
  </div>
</template>

<script setup name="SysMesgDetail">
import { getMesgDetail } from "@/api/message/sysMessage";

const { proxy } = getCurrentInstance();
const route = useRoute();

const loading = ref(false);
const dataContent = ref({});

onMounted(() => {
  loading.value = true;
  getMesgDetail(route.params.mesgId)
    .then((res) => {
      dataContent.value = res.data;
      try {
        dataContent.value.noticeContent = JSON.parse(dataContent.value.noticeContent);
      } catch (e) {
        dataContent.value.noticeContent = dataContent.value.noticeContent || "";
      }
      //dataContent.value.noticeContent = JSON.parse(dataContent.value.noticeContent) || "";
    })
    .finally(() => {
      loading.value = false;
    })
    .catch((err) => {
      toBack();
    });
});

//返回
const toBack = () => {
  const obj = { path: "/message/sysMessage" };
  proxy.$tab.closeOpenPage(obj);
};
</script>

<style lang="scss" scoped>
.app-container {
  min-height: 400px;
}
.title-warp {
  border-bottom: 1px solid #cccccc;
  margin-bottom: 20px;
  .mesg-time {
    font-size: 15px;
    color: #888888;
  }
}
.content {
  overflow: hidden;
  padding: 20px;
  word-break: break-all;
  ::v-deep(a) {
    color: var(--theme);
  }
}
</style>
