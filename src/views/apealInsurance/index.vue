<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height" v-loading="loading">
          <div class="home-style">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">{{ teamTitle[activeTab] }}</span>
          </div>
          <div class="home-box">
            <div
              class="home-item"
              v-for="item in assetsOptionsComputed"
              :key="item.id"
              :class="{ actived: item.id == teamId }"
              @click="clickAll(item)"
            >
              <div class="home-item-title">
                <span>{{ item.cname }}</span>
                <span class="home-item-count ml10">({{ item.teamCaseCount }})</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <!-- 调解案件 -->
        <mediate
          ref="mediateRef"
          @getChildCourtData="getCourtData"
          @downFile="exportFile"
          @resetTeamId="resetTeamId"
          v-if="activeTab == '0'"
        />
        <!-- 网上立案 -->
        <onlineFiling
          ref="onlineFilingRef"
          @getChildCourtData="getCourtData"
          @downFile="exportFile"
          @resetTeamId="resetTeamId"
          v-if="activeTab == '1'"
        />
        <!-- 立案开庭 -->
        <caseTrail
          ref="caseTrailRef"
          :courtSelectData="courtSelectData"
          @getChildCourtData="getCourtData"
          @downFile="exportFile"
          @resetTeamId="resetTeamId"
          v-if="activeTab == '2'"
        />
        <!-- 裁判结果 -->
        <judgment
          ref="judgmentRef"
          :courtSelectData="courtSelectData"
          :assetsOptions="assetsOptions"
          @getChildCourtData="getCourtData"
          @downFile="exportFile"
          @resetTeamId="resetTeamId"
          v-if="activeTab == '3'"
        />
        <!-- 诉讼执行 -->
        <litigation
          ref="litigationRef"
          :courtSelectData="courtSelectData"
          @getChildCourtData="getCourtData"
          @downFile="exportFile"
          @resetTeamId="resetTeamId"
          v-if="activeTab == '4'"
        />
        <!-- 诉讼保全 -->
        <save
          ref="saveRef"
          :courtSelectData="courtSelectData"
          @getChildCourtData="getCourtData"
          @downFile="exportFile"
          @resetTeamId="resetTeamId"
          v-if="activeTab == '5'"
        />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import mediate from "./page/mediate.vue";
import onlineFiling from "./page/onlineFiling.vue";
import caseTrail from "./page/caseTrail.vue";
import judgment from "./page/judgment.vue";
import litigation from "./page/litigation.vue";
import save from "./page/save.vue";
import {
  getCourtNameOptions,
  getCaseSmallStageCount,
  getMaterialCount,
  getCaseFreezeCaseCount,
} from "@/api/apealInsurance/common";
import {
  exportMediateData,
  exportFilingData,
  exportCaseTrialData,
  exportJudgmentData,
  exportLitigationData,
  exportSaveData,
  exportMaterialData,
} from "@/api/apealInsurance/downFile.js";
import { ElLoading } from "element-plus";
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const store = useStore();

const query = ref({});

const teamId = ref(undefined);

const loading = ref(false);

const courtSelectData = ref([]);

const refList = ref([
  "mediateRef",
  "onlineFilingRef",
  "caseTrailRef",
  "judgmentRef",
  "litigationRef",
  "saveRef",
]);

const teamTitle = ref([
  "机构调解排名",
  "机构立案排名",
  "机构开庭排名",
  "机构判决案件排名",
  "机构执行案件排名",
  "机构保全案件排名",
]);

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
  Mediate: "0",
  OnlineFiling: "1",
  CaseTrial: "2",
  Judgment: "3",
  Litigation: "4",
  PreservativeMeasures: "5",
  MaterialStatistics: "6",
});

const assetsOptions = ref([]);

//路由判断
function getRouteName() {
  let routeName = route.name;
  activeTab.value = tabData.value[routeName];
}
getRouteName();

const getNameOptions = (value) => {
  getCourtNameOptions({ teamId: value }).then((res) => {
    courtSelectData.value = res.data;
  });
};
getNameOptions();

const assetsOptionsComputed = computed(() =>
  assetsOptions.value.sort((a, b) => b.teamCaseCount - a.teamCaseCount)
);

// 获取左侧机构数据
const getCourtData = (value) => {
  loading.value = true;
  if (activeTab.value == "5") {
    getCaseFreezeCaseCount(value)
      .then((res) => {
        assetsOptions.value = res.data;
      })
      .finally(() => {
        loading.value = false;
      });
  } else {
    getCaseSmallStageCount(value)
      .then((res) => {
        assetsOptions.value = res.data;
      })
      .finally(() => {
        loading.value = false;
      });
  }
};

const resetTeamId = (value) => {
  teamId.value = value;
  getNameOptions();
};

function clickAll(value) {
  teamId.value = value.id;
  getNameOptions(teamId.value);
  proxy.$refs[refList.value[activeTab.value]].clickAll(teamId.value);
}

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

.actived {
  background-color: #e6f7ff;
  border-right: 2px solid #1890ff;
}
</style>
