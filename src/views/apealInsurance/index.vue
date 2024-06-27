<template>
  <div class="app-container">
    <!-- 调解案件 -->
    <mediate ref="mediateRef" @downFile="exportFile" v-if="activeTab == 0" />
    <!-- 网上立案 -->
    <onlineFiling ref="onlineFilingRef" @downFile="exportFile" v-if="activeTab == 1" />
    <!-- 立案开庭 -->
    <caseTrail
      ref="caseTrailRef"
      @downFile="exportFile"
      :courtSelectData="courtSelectData"
      v-if="activeTab == 2"
    />
    <!-- 裁判结果 -->
    <judgment
      ref="judgmentRef"
      @downFile="exportFile"
      :courtSelectData="courtSelectData"
      v-if="activeTab == 3"
    />
    <!-- 诉讼执行 -->
    <litigation
      ref="litigationRef"
      @downFile="exportFile"
      :courtSelectData="courtSelectData"
      v-if="activeTab == 4"
    />
    <!-- 诉讼保全 -->
    <save
      ref="saveRef"
      @downFile="exportFile"
      :courtSelectData="courtSelectData"
      v-if="activeTab == 5"
    />
    <!-- 诉讼材料送达 -->
    <materialsSend ref="materialsSendRef" v-if="activeTab == 6" />
  </div>
</template>

<script setup>
import mediate from "./page/mediate.vue";
import onlineFiling from "./page/onlineFiling.vue";
import caseTrail from "./page/caseTrail.vue";
import judgment from "./page/judgment.vue";
import litigation from "./page/litigation.vue";
import materialsSend from "./page/materialsSend.vue";
import save from "./page/save.vue";
import { getCourtNameOptions } from "@/api/apealInsurance/common";
import {
  exportMediateData,
  exportFilingData,
  exportCaseTrialData,
  exportJudgmentData,
  exportLitigationData,
  exportSaveData,
} from "@/api/apealInsurance/downFile.js";
import { ElLoading } from "element-plus";
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const store = useStore();

const courtSelectData = ref([]);

const apiInfo = ref([
  exportMediateData,
  exportFilingData,
  exportCaseTrialData,
  exportJudgmentData,
  exportLitigationData,
  exportSaveData,
]);

const activeTab = ref("0");
const tabData = ref({
  Mediate: 0,
  OnlineFiling: 1,
  CaseTrial: 2,
  Judgment: 3,
  Litigation: 4,
  PreservativeMeasures: 5,
  MaterialStatistics: 6,
});

//路由判断
function getRouteName() {
  let routeName = route.name;
  activeTab.value = tabData.value[routeName];
}
getRouteName();

getCourtNameOptions().then((res) => {
  courtSelectData.value = res.data;
});

const exportFile = (value) => {
  const loading = ElLoading.service({
    lock: true,
    text: "正在下载",
    background: "rgba(0, 0, 0, 0.7)",
  });
  apiInfo.value[activeTab.value](value)
    .then((res) => {
      const link = document.createElement("a");
      const blob = new Blob([res]);
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute(
        "download",
        `${
          ["调解案件", "网上立案", "立案开庭", "判决与结果", "诉讼执行", "诉讼保全"][
            activeTab.value
          ]
        }表${+new Date()}.xlsx`
      );
      link.click();
      URL.revokeobjectuRL(link.href);
    })
    .finally(() => {
      loading.close();
    });
};

onMounted(() => {
  getRouteName();
});
</script>

<style lang="scss" scoped></style>
<style>
.el-table__header-wrapper .el-checkbox {
  display: none;
}

.home-box {
  color: #666;
  min-height: 800px;
  border-right: 1px solid #f1f1f1;
  margin-top: 20px;
}

.home-box .home-item {
  padding: 10px 20px;
  font-size: 15px;
  cursor: pointer;
}

.home-box .home-item:hover {
  background-color: #e6f7ff;
  border-right: 2px solid #1890ff;
}
</style>
