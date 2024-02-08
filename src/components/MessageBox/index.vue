<template>
  <transition name="down" v-if="isShow">
    <div class="message-box-warp" :class="{ 'is-right': isRight }">
      <div class="title">
        <div class="text">{{ title }}</div>
        <el-icon class="my-confirm-close" :size="16" @click.stop="cancel">
          <Close />
        </el-icon>
      </div>
      <div class="content-warp">
        <div class="content">
          <p>{{ content }}</p>
        </div>
      </div>
      <div class="btn-warp">
        <el-button @click.stop="cancel">{{ notBtnText }}</el-button>
        <el-button type="primary" @click.stop="confirm">{{ yesBtnText }}</el-button>
      </div>
    </div>
  </transition>
</template>

<script setup name="myConfirm">
import { ElButton, ElIcon } from "element-plus";
import { Close } from "@element-plus/icons-vue";
const props = defineProps({
  title: {
    type: String,
    default: "系统提示",
  },
  content: {
    type: String,
    default: "",
  },
  notBtnText: {
    type: String,
    default: "取 消",
  },
  yesBtnText: {
    type: String,
    default: "确 认",
  },
  cancel: {
    type: Function,
  },
  confirm: {
    type: Function,
  },
});
const isShow = ref(true); //是否显示
const isRight = ref(false);

onMounted(() => {
  setTimeout(() => {
    isRight.value = true;
  }, 500);
});
</script>

<style lang="scss" scoped>
.message-box-warp.is-right {
  right: 20px;
}
.message-box-warp {
  position: fixed;
  z-index: 10000;
  width: 300px;
  height: auto;
  overflow: hidden;
  right: -300px;
  bottom: 20px;
  background-color: #ffffff;
  padding-bottom: 20px;
  box-shadow: 0px 12px 32px 4px rgba(0, 0, 0, 0.04), 0px 8px 20px rgba(0, 0, 0, 0.08);
  border-radius: 4px;
  transition: 0.3s, transform 0.3s, left 0.3s, right 0.3s, top 4s, bottom 0.3s;
  .title {
    padding: 14px 15px;
    line-height: 20px;
    color: #303133;
    font-size: 16px;
    background-color: #c8c9cc;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .content-warp {
    padding: 15px;
    color: #606266;
    font-size: 14px;
    .content > p {
      margin: 0;
      line-height: 24px;
    }
  }
  .btn-warp {
    padding: 5px 15px 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
  }
}
.my-confirm-close {
  cursor: pointer;
}
</style>
