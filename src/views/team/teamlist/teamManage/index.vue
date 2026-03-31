<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="3" :xs="24">
        <div class="head-container mb20" style="color: #888888">
          <svg-icon class="mr5" icon-class="user" color="#888888" />
          机构管理
        </div>
        <div class="head-container">
          <el-tabs class="mytabs" tab-position="left" v-model="tabActive">
            <el-tab-pane label="机构资料" name="0"></el-tab-pane>
            <el-tab-pane label="组织架构查看" name="1"></el-tab-pane>
            <el-tab-pane label="标签设置查看" name="3"></el-tab-pane>
            <el-tab-pane label="法院管理" name="4"></el-tab-pane>
            <el-tab-pane label="合同管理" name="5"></el-tab-pane>
            <el-tab-pane label="保证金管理" name="6"></el-tab-pane>
            <el-tab-pane label="退出管理" name="7"></el-tab-pane>
            <el-tab-pane label="风控合规培训" name="8"></el-tab-pane>
            <el-tab-pane label="收款账户管理" name="9"></el-tab-pane>
          </el-tabs>
        </div>
      </el-col>
      <el-col :span="21" :xs="24">
        <!-- 机构资料 -->
        <teaminfo v-if="tabActive === '0'" isEdit />
        <!-- 组织架构查看 -->
        <organization v-if="tabActive === '1'" />
        <!-- 实名认证/审核设置 -->
        <verifySet v-if="tabActive === '2'" />
        <!-- 标签设置查看 -->
        <stampSet v-if="tabActive === '3'" />
        <!-- 法院管理 -->
        <courtManage v-if="tabActive === '4'" />
        <!-- 合同管理 -->
        <contractManage v-if="tabActive === '5'" />
        <!-- 保证金管理 -->
        <depositManage v-if="tabActive === '6'" />
        <!-- 退出管理 -->
        <exitManage v-if="tabActive === '7'" />
        <!-- 风控合规培训 -->
        <riskTraining v-if="tabActive === '8'" />
        <!-- 收款账户管理 -->
        <collectionAccountManage v-if="tabActive === '9'" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="TeamManage">
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import teaminfo from "./page/teaminfo";
import organization from "./page/organization";
import verifySet from "./page/verifySet";
import stampSet from "./page/stampSet";
import courtManage from "./page/courtManage";
import contractManage from "./page/contractManage";
import depositManage from "./page/depositManage";
import exitManage from "./page/exitManage";
import riskTraining from "./page/riskTraining";
import collectionAccountManage from "./page/collectionAccountManage";

const route = useRoute();
const allowedTabs = new Set(["0", "1", "3", "4", "5", "6", "7", "8", "9"]);
const getTabFromRoute = () => {
  const t = String(route.query.tab || "");
  return allowedTabs.has(t) ? t : "0";
};

const tabActive = ref(getTabFromRoute());

watch(
  () => route.query.tab,
  () => {
    tabActive.value = getTabFromRoute();
  }
);
</script>

<style scoped></style>
