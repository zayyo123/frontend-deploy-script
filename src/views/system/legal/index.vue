<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container mb20" style="color: #888888">
          <svg-icon class="mr5" icon-class="safe" color="#888888" />
          合规设置
        </div>
        <div class="head-container">
          <el-tabs
            class="mytabs"
            tab-position="left"
            v-model="tabActive"
            @tab-click="tabChange"
          >
            <el-tab-pane
              label="信息安全"
              name="0"
              v-if="checkPermi(['system:legal:info'])"
            ></el-tab-pane>
            <template v-if="!isOtherClick">
              <el-tab-pane
                label="水印设置"
                name="1"
                v-if="checkPermi(['system:legal:water'])"
              ></el-tab-pane>
              <el-tab-pane
                label="页面限制"
                name="2"
                v-if="checkPermi(['system:legal:page'])"
              ></el-tab-pane>
              <el-tab-pane
                label="标签管理"
                name="3"
                v-if="checkPermi(['system:legal:label'])"
              ></el-tab-pane>
              <el-tab-pane
                label="合规宣导"
                name="4"
                v-if="checkPermi(['system:legal:rules'])"
              ></el-tab-pane>
              <el-tab-pane
                label="实名认证"
                name="5"
                v-if="checkPermi(['system:legal:name'])"
              ></el-tab-pane>
              <el-tab-pane
                label="安全验证"
                name="6"
                v-if="checkPermi(['system:legal:safety'])"
              ></el-tab-pane>
              <el-tab-pane
                label="资料链接有效期"
                name="7"
                v-if="checkPermi(['system:legal:linkValidity'])"
              />
              <el-tab-pane
                label="百度地图密钥"
                name="8"
                v-if="checkPermi(['system:legal:baiduMapKey'])"
              ></el-tab-pane>
              <el-tab-pane label="白名单访问" name="9"></el-tab-pane>
            </template>
          </el-tabs>
        </div>
      </el-col>

      <el-col :span="20" :xs="24">
        <infoSafe
          v-if="tabActive == 0 && checkPermi(['system:legal:info'])"
          :selectNum="selectNum"
          :isOtherClick="isOtherClick"
          :selectId="selectId"
        />
        <watermark v-if="tabActive == 1" />
        <pageLimit v-if="tabActive == 2" />
        <labelVue v-if="tabActive == 3" />
        <propagate v-if="tabActive == 4" />
        <realname v-if="tabActive == 5" />
        <safetyCheck v-if="tabActive == 6" />
        <linkValidity v-if="tabActive == 7" />
        <baiduMapKey v-if="tabActive == 8" />
        <whiteVue
          v-if="tabActive == 9"
          v-model:status="states.whitelistStatus"
        />
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Legal">
import infoSafe from "./page/infoSafe";
import watermark from "./page/watermark";
import pageLimit from "./page/pageLimit";
import labelVue from "./page/label";
import propagate from "./page/propagate";
import realname from "./page/realname";
import safetyCheck from "./page/safetyCheck";
import baiduMapKey from "./page/baiduMapKey";
import { checkPermi } from "@/utils/permission";
import linkValidity from "./page/linkValidity";
import whiteVue from "./page/white.vue";
const { proxy } = getCurrentInstance();
const route = useRoute();
const states = reactive({
  whitelistStatus: false,
});
const isOtherClick = ref(false);
const selectNum = ref(0);
const selectId = ref([]);

const tabActive = ref("0");

//检测权限
function checkPower() {
  if (checkPermi(["system:legal:info"])) {
    tabActive.value = "0";
  } else if (checkPermi(["system:legal:water"])) {
    tabActive.value = "1";
  } else if (checkPermi(["system:legal:page"])) {
    tabActive.value = "2";
  } else if (checkPermi(["system:legal:label"])) {
    tabActive.value = "3";
  } else if (checkPermi(["system:legal:rules"])) {
    tabActive.value = "4";
  } else if (checkPermi(["system:legal:name"])) {
    tabActive.value = "5";
  } else if (checkPermi(["system:legal:safety"])) {
    tabActive.value = "6";
  } else if (checkPermi(["system:legal:linkValidity"])) {
    tabActive.value = "7";
  } else if (checkPermi(["system:legal:baiduMapKey"])) {
    tabActive.value = "8";
  } else {
    tabActive.value = undefined;
  }
}
checkPower();

function getRoute() {
  try {
    if (Object.keys(route.query).length > 0) {
      const isOther = JSON.parse(route.query.isOther || false);
      isOtherClick.value = !!isOther;
      selectId.value = Array.isArray(route.query.selectId)
        ? route.query.selectId
        : route.query.selectId
          ? [route.query.selectId]
          : [];
      selectNum.value = selectId.value.length;
    } else {
      isOtherClick.value = false;
      selectNum.value = 0;
    }
  } catch (error) {
    isOtherClick.value = false;
    selectNum.value = 0;
  }
}
getRoute();

watch(
  () => route.query,
  () => {
    getRoute();
  },
  { deep: true },
);
</script>

<style scoped></style>
