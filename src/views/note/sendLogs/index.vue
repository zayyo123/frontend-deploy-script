<template>
  <div class="app-container">
    <el-tabs v-model="activeTab" class="demo-tabs " @tab-click="handleClick">
      <el-tab-pane label="资产端" name="0" v-if="checkPermi(['note:sendLogs:zcPage'])"> </el-tab-pane>
      <el-tab-pane label="催收端" name="1" v-if="checkPermi(['note:sendLogs:colllectPage'])">
        <template #label>
          <div style="display:flex;align-items: center;">
            催收端
            <el-tooltip v-if="activeTab == 1" effect="light" placement="right">
              <template #content>
                <div style="color:#409eff;font-size:12px;">
                  提示：默认展示所有机构的短信发送信息，筛选机构后则列表tab列表对应展示改机构的短信发送信息
                </div>
              </template>
              <el-icon color="#409eff" style="margin-left:5px;">
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </div>
        </template>
      </el-tab-pane>
      <el-tab-pane label="调诉端" name="2" v-if="checkPermi(['note:sendLogs:mediationPage'])"> </el-tab-pane>
    </el-tabs>
    <zcPage v-if="activeTab == 0 && checkPermi(['note:sendLogs:zcPage'])" />
    <colllectPage v-if="activeTab == 1 && checkPermi(['note:sendLogs:colllectPage'])" />
    <mediationPage v-if="activeTab == 2 && checkPermi(['note:sendLogs:mediationPage'])" />
  </div>
</template>
<script setup name="SendLogs">
import { checkPermi } from "@/utils/permission";
import colllectPage from './page/colllectPage';
import mediationPage from './page/mediationPage';
import zcPage from './page/zcPage';
const activeTab = ref('2')
</script>
<style lang="scss" scoped></style>
