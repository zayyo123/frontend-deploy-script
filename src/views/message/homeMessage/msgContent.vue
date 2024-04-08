<template>
  <div class="app-container" v-loading="loading">
    <el-row class="mb8">
      <el-col :span="1.5">
        <el-button plain @click="toBack">返回列表</el-button>
      </el-col>
    </el-row>
    <div class="delete-info" v-if="isdelete">
      <el-icon class="icon"><WarningFilled /></el-icon>
      <span>消息已被删除无法查看</span>
    </div>
    <div class="warp" v-else>
      <div class="title-warp pb5">
        <h2 class="text-center">{{ dataContent.noticeTitle }}</h2>
        <div class="text-center mesg-time">
          <!-- <span>发布日期：</span> -->
          <span>{{ dataContent.createTime }}</span>
          <!-- <span class="ml10">已阅数量：</span>
          <span>{{ dataContent.readingVolume || 0 }}</span> -->
        </div>
      </div>
      <div class="content" v-html="dataContent.noticeContent"></div>
    </div>
  </div>
</template>

<script setup name="MsgContent">
import { getUserNotice } from "@/api/message/homeMessage";

const { proxy } = getCurrentInstance();
const route = useRoute();
const store = useStore();

const isdelete = ref(false);

const loading = ref(false);
const dataContent = ref({});

onMounted(() => {
  loading.value = true;
  getUserNotice({ id: route.params.mesgId })
    .then((res) => {
      dataContent.value = res.data;
      if (dataContent.value.status == "1") {
        isdelete.value = true;
      } else {
        isdelete.value = false;
      }
      try {
        dataContent.value.noticeContent = JSON.parse(dataContent.value.noticeContent);
      } catch (e) {
        dataContent.value.noticeContent = dataContent.value.noticeContent || "";
      }
    })
    .finally(() => {
      loading.value = false;
      if (route.query.isread != undefined) {
        store.dispatch("restart");
        nextTick(() => {
          if (store.getters.headMsg.length == 1) {
            store.dispatch("getHeadMsgs");
          }
        });
      }
    })
    .catch((err) => {
      toBack();
    });
});

//返回
const toBack = () => {
  const obj = { path: "/message/homeMessage" };
  proxy.$tab.closeOpenPage(obj);
};
</script>

<style lang="scss" scoped>
.app-container {
  min-height: 400px;
}
.warp {
  .title-warp {
    border-bottom: 1px solid #cccccc;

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
}
.delete-info {
  display: flex;
  align-items: center;
  justify-content: center;
  .icon {
    margin-right: 8px;
    color: #e6a23c;
    font-size: 18px;
  }
}
</style>
