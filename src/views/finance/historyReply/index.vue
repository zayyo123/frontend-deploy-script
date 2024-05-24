<template>
  <div class="app-container">
      <el-tabs
        v-model="activeName"
        type="card"
        class="demo-tabs"
    >
        <el-tab-pane label="历史还款记录" name="1" v-if="checkPermi(['finance:historyReply:replyTab'])"></el-tab-pane>
        <el-tab-pane label="导入还款记录" name="2" v-if="checkPermi(['finance:historyReply:importReply'])"></el-tab-pane>
  </el-tabs>
  <!-- 历史还款记录 -->
  <replyTabVue v-if="activeName == '1'" ref="replyTabRef" />
  <!-- 导入还款记录 -->
  <importReplyVue  v-if="activeName == '2'" ref="importReplyVueRef" />
  </div>
</template>

<script setup name="HistoryReply">
import importReplyVue from './table/importReply.vue';
import replyTabVue from './table/replyTab.vue';
import { checkPermi } from "@/utils/permission";
//全局属性
const { proxy } = getCurrentInstance();
//表单切换
const activeName = ref("1");
//检测权限
function checkPower(){
  if(checkPermi(['finance:historyReply:replyTab'])){
    activeName.value = "1";
  }else if(checkPermi(['finance:historyReply:importReply'])){
    activeName.value = "2";
  }else{
    activeName.value = undefined;
  }
}
checkPower()
</script>

<style>

</style>