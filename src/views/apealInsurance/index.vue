<template>
  <div class="app-container">
    <el-row :gutter="20" style="height: 100%">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">{{ titleObj[activeTab] }}</span>
          </div>
          <div class="home-box">
            <div class="home-item" v-for="item in assetsOptionsComputed" :key="item.name">
              <div class="home-item-title">
                <span>{{ item.name }}</span>
                <span class="home-item-count ml10">({{ item.count }})</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <!-- 调解案件 -->
        <mediate ref="mediateRef" v-if="activeTab == 0" />
        <!-- 网上立案 -->
        <onlineFiling ref="onlineFilingRef" v-if="activeTab == 1" />
        <!-- 立案开庭 -->
        <caseTrail ref="caseTrailRef" v-if="activeTab == 2" />
        <!-- 裁判结果 -->
        <judgment ref="judgmentRef" v-if="activeTab == 3" />
        <!-- 诉讼执行 -->
        <litigation ref="litigationRef" v-if="activeTab == 4" />
        <!-- 诉讼保全 -->
        <save ref="saveRef" v-if="activeTab == 5" />
        <!-- 诉讼材料送达 -->
        <materialsSend ref="materialsSendRef" v-if="activeTab == 6" />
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
import materialsSend from "./page/materialsSend.vue";
import save from "./page/save.vue";
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const store = useStore();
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

const titleObj = {
  0: "机构立案排名",
  1: "机构开庭排名",
  2: "机构判决案件排名",
  3: "机构执行案件排名",
  4: "机构保全案件排名",
  5: "机构送达材料排名",
};

const assetsOptions = ref([
  { name: "法德东恒律师事务所", count: +new Date() % 900 },
  { name: "众成清泰律师事务所", count: +new Date() % 899 },
  { name: "求正沃德律师事务所", count: +new Date() % 899 },
  { name: "广信君达律师事务所", count: +new Date() % 897 },
  { name: "泰和泰律师事务所", count: +new Date() % 897 },
  { name: "海普睿诚律师事务所", count: +new Date() % 896 },
  { name: "珠穆朗玛律师事务所", count: +new Date() % 888 },
  { name: "元正盛业律师事务所", count: +new Date() % 877 },
]);

//路由判断
function getRouteName() {
  let routeName = route.name;
  activeTab.value = tabData.value[routeName];
}
getRouteName();

//点击全部
function clickAll() {
  router.push({
    name: "home",
  });
}
const assetsOptionsComputed = computed(() =>
  assetsOptions.value.sort((a, b) => b.count - a.count)
);

onMounted(() => {
  getRouteName();
});
</script>

<style lang="scss" scoped>
.home-box {
  color: #666;
  min-height: 800px;
  border-right: 1px solid #f1f1f1;
  margin-top: 20px;

  .home-item {
    padding: 10px 20px;
    font-size: 15px;
    cursor: pointer;
  }

  .home-item:hover {
    background-color: #e6f7ff;
    border-right: 2px solid #1890ff;
  }
}
</style>
<style>
.el-table__header-wrapper .el-checkbox {
  display: none;
}
</style>
