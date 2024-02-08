<template>
  <div class="scroll-warp" v-if="list.length && isShow">
    <!-- information -->
    <svg-icon
      icon-class="information"
      class="el-input__icon"
      style="height: 32px; width: 16px; color: #ffa731"
    />
    <div class="scroll">
      <div class="item" v-for="item in list" :key="item.id" :title="item.messageContent">
        {{ item.messageContent }}
      </div>
    </div>
    <!-- <vue3-seamless-scroll
      :list="list"
      v-model="scroll"
      class="scroll"
      direction="left"
      :step="0.5"
      :limitScrollNum="5"
    >
      <div class="item" v-for="item in list" :key="item.id">
        {{ item.messageContent }}
      </div>
    </vue3-seamless-scroll> -->
  </div>
</template>

<script setup>
import { Vue3SeamlessScroll } from "vue3-seamless-scroll";
import { messageList } from "@/api/message/homeMessage";

const store = useStore();

const scroll = ref(true);
const list = ref([]);
const isShow = ref(false);
const timer = ref(null);

const dotMsg = computed(() => store.getters.dotMsg);
const popMsg = computed(() => store.getters.popMsg);

watch(
  () => dotMsg,
  (newval, oldval) => {
    if (newval) {
      if (oldval && oldval.data.unreadNum > newval.data.unreadNum) {
        getList();
      } else if (!oldval) {
        getList();
      }
    }
  }
);

watch(
  () => popMsg,
  (newval, oldval) => {
    if (newval) {
      if (oldval && oldval.data.unreadNum > newval.data.unreadNum) {
        getList();
      } else if (!oldval) {
        getList();
      }
    }
  }
);

//获取系统消息未读第一条
function getList() {
  let query = {
    pageNum: 1,
    pageSize: 10,
    messageType: 0,
    read: 0,
  };
  messageList(query).then((res) => {
    list.value = [];
    if (res.rows.length > 0) {
      list.value.push(res.rows[0]);
    }
    nextTick(() => {
      timerFunc();
    });
  });
}
getList();

//倒计时
function timerFunc() {
  isShow.value = true;
  timer.value = setTimeout(() => {
    isShow.value = false;
    clearTimeout(timer.value);
    timer.value = null;
  }, 10000);
}
</script>

<style lang="scss" scoped>
.scroll-warp {
  height: 24px;
  padding: 0 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  background-color: #fffce7;
  margin-top: 2px;
  border-top: 1px solid #fffbe7;
  border-bottom: 1px solid #fffbe7;
  .scroll {
    overflow: hidden;
    flex: 1;
    margin-left: 10px;
    .item {
      // display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 3px 0;
      font-size: 14px;
      font-weight: unset;
      color: #606266;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
