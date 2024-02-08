<template>
  <div class="nav-message">
    <el-popover
      placement="bottom-start"
      :width="350"
      title="站内消息通知"
      trigger="hover"
      @show="getMessage"
    >
      <template #reference>
        <el-badge
          :value="websocketData.unreadNum"
          :max="99"
          :hidden="!websocketData.unreadNum"
        >
          <el-icon :size="20">
            <Bell />
          </el-icon>
        </el-badge>
      </template>
      <el-scrollbar max-height="400px" wrap-class="message-scrollbar-warp">
        <ul class="message-warp" v-if="messageList.length > 0">
          <li v-for="item in messageList" :key="item.id" @click="toHomeMessage(item.id)">
            <p class="content">{{ item.messageContent }}</p>
            <p class="time">{{ item.createTime }}</p>
          </li>
        </ul>
        <div class="warp-text" v-else>暂无数据</div>
      </el-scrollbar>
    </el-popover>
  </div>
</template>

<script setup>
import { getNavMessage } from "@/api/message/homeMessage";
const { proxy } = getCurrentInstance();
const store = useStore();
const router = useRouter();
// 红点数据
const websocketData = ref({
  unreadNum: 0,
});
const popData = ref({}); //弹窗数据
const messageBox = ref(false);
const messageList = computed(() => store.getters.headMsg);

const webSocketmsg = computed(() => store.getters.webSocketmsg);
const dotMsg = computed(() => store.getters.dotMsg);
const popMsg = computed(() => store.getters.popMsg);

watch(
  () => dotMsg.value,
  (newval, oldval) => {
    websocketData.value = newval.data;
    //初次进入页面
    // if (!oldval && newval.data.unreadNum > 1) {
    //   handleconfirm(newval);
    // }
    //有新的消息
    // if (
    //   oldval &&
    //   newval.data.unreadNum > 1 &&
    //   newval.data.unreadNum > oldval.data.unreadNum
    // ) {
    //   handleconfirm(newval);
    // }
  }
);

watch(
  () => popMsg.value,
  (newval) => {
    proxy
      .$myconfirm({
        title: newval.title,
        content: newval.content,
        yesBtnText: "查 看",
        notBtnText: "关 闭",
      })
      .then(() => {
        router.push("/message/homeMessage");
      });
  }
);
//获取信息列表
function getMessage() {
  store.dispatch("getHeadMsgs");
}

//跳转
function toHomeMessage(id) {
  router.push({
    path: `/message/homeMessage-content/msgContent/${id}`,
    query: { isread: false },
  });
}

//弹窗
function handleconfirm(newData) {
  proxy
    .$myconfirm({
      title: "消息提醒",
      content: `您有${newData.data.unreadNum}条未读消息，请及时处理！`,
      yesBtnText: "查 看",
      notBtnText: "关 闭",
    })
    .then(() => {
      router.push("/message/homeMessage");
    });
  // ElMessageBox.confirm(
  //   `您有${newData.data.unreadNum}条未读消息，请及时处理！`,
  //   "消息提醒",
  //   {
  //     confirmButtonText: "查 看",
  //     cancelButtonText: "关 闭",
  //     position: "bottom-right",
  //   }
  // ).then(() => {
  //   router.push("/message/homeMessage");
  // });
}
</script>

<style lang="scss" scoped>
.nav-message {
  display: inline-block;
  padding: 0 8px;
  height: 100%;
  vertical-align: text-bottom;
  margin-right: 8px;
}
:deep(.el-badge) {
  display: inline-block;
  width: 20px;
  height: 20px;
  vertical-align: -2px;
}
:deep(.el-badge__content.is-fixed) {
  top: 10px;
}
.message-warp {
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    position: relative;
    transition: background-color 0.25s ease;
    padding: 10px 10px 0 10px;
    cursor: pointer;
    &:hover {
      background-color: #f5f7fa;
    }
    &:after {
      content: "";
      display: block;
      position: absolute;
      top: 16px;
      left: 6px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #f56c6c;
    }
    p {
      margin-left: 10px;
      line-height: 20px;
    }
    .content {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 16px;
    }
    .time {
      font-size: 15px;
      padding: 5px 0 10px;
    }
  }
  li:not(:last-child) > .time {
    border-bottom: 1px solid #f5f7fa;
  }
}
.warp-text {
  line-height: 60px;
  width: 100%;
  color: #909399;
  text-align: center;
}
</style>
