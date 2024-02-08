<template>
  <el-dialog
    :title="title"
    :width="width"
    v-model="open"
    :before-close="cancel"
  >
    <div class="tipMsg" v-if="tipMsgType">{{ tipMsg }}</div>
    <div class="errMsg" v-else>
      <p v-for="(errMsg, index) in tipMsg" :key="index">{{ errMsg }}</p>
    </div>
    <template #footer>
      <div :class="`text-${align}`">
        <el-button @click="cancel()">{{ cancelText }}</el-button>
        <el-button type="primary" @click="submit()">{{ confirmText }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
const emits = defineEmits(["submit","cancel"]);
defineProps({
  title: {
    type: String,
    default: "提示",
  },
  align: {
    type: String,
    default: "center",
  },
  width: {
    type: String,
    default: "30%",
  },
  cancelText: {
    type: String,
    default: "取消",
  },
  confirmText: {
    type: String,
    default: "确认",
  },
});
const open = ref(false);
const params = ref(null);
const tipMsg = ref(undefined);

const tipMsgType = computed(() => !Array.isArray(tipMsg.value));
// 确认
function submit() {
  // if (typeof callback.value == "function") {
  //   callback.value();
  // }
  open.value = false
  emits("submit",params.value);
}
// 打开弹窗
function opendialog(data) {
  open.value = true;
  params.value = data.params;
  tipMsg.value = data.tipMsg;
}
// 关闭弹窗
function cancel() {
  open.value = false;
  params.value = undefined;
  emits("cancel")
}

defineExpose({
  opendialog,
});
</script>
