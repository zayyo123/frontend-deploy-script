<template>
  <div class="app-container">
     <el-row :gutter="20" style="height: 100%">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构立案排名</span>
          </div>
          <div class="home-box">
            <div class="home-item" v-for="item in assetsOptions" :key="item.name">
              <div class="home-item-title">
                <span>{{ item.name }}</span>
                <span class="home-item-count ml10">({{ item.count }})</span>
              </div>               
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <!-- 网上立案 -->
        <onlineFiling  ref="onlineFilingRef" v-if="activeTab==0" />
        <!-- 立案开庭 -->
        <caseTrail  ref="caseTrailRef" v-if="activeTab==1" />
        <!-- 裁判结果 -->
        <judgment  ref="judgmentRef" v-if="activeTab==2" />
        <!-- 诉讼执行 -->
        <litigation  ref="litigationRef" v-if="activeTab==3" />
        <!-- 诉讼保全 -->
        <save  ref="saveRef" v-if="activeTab==4" />
        <!-- 诉讼材料送达 -->
        <materialsSend  ref="materialsSendRef" v-if="activeTab==5" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import onlineFiling from "./page/onlineFiling.vue"
import caseTrail from "./page/caseTrail.vue"
import judgment from "./page/judgment.vue"
import litigation from "./page/litigation.vue"
import materialsSend from "./page/materialsSend.vue"
import save from "./page/save.vue"
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const store = useStore()
const assetsName = ref("");
const activeTab = ref("0");
const tabData = ref({
  OnlineFiling:0,
  CaseTrial:1,
  Judgment:2,
  Litigation:3,
  PreservativeMeasures:4,
  MaterialStatistics:5
})

const assetsOptions = ref([
    {name:'芙蓉律所',count:'108'},
    {name:'恒天律所',count:'120'},
    {name:'海德律所',count:'86'},
    {name:'华泰律所',count:'108'},
]);

//路由判断
function getRouteName(){
  console.log(route)
  let routeName = route.name;
  activeTab.value = tabData.value[routeName];
}
getRouteName();

//点击全部
function clickAll(){
  router.push({
    name:'home'
  })
}

onMounted(() => {
  getRouteName();
})

</script>

<style lang="scss" scoped>
.home-box{
    color:#666;
    min-height: 800px;
    border-right: 1px solid #f1f1f1;
    margin-top: 20px;
    .home-item{
        padding: 10px 20px;
        font-size: 15px;
        cursor: pointer;
    }
    .home-item:hover{
        background-color: #e6f7ff;
        border-right: 2px solid #1890ff;
    }
}
</style>