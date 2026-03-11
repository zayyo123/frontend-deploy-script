<template>
  <div class="app-container home">
    <DataOverview v-if="checkPermi(['report:dataOverview:overview'])" />
    <!-- 资产批次维度 -->
    <assetDimensionVue ref="assetDimensionVueRef" v-if="checkPermi(['report:dataOverview:assetDimensionVue'])" />
    <!-- 机构维度 -->
    <institutionalVue ref="institutionalDimensionVueRef" v-if="checkPermi(['report:dataOverview:institutionalVue'])" />
    <!-- 时间维度 -->
    <timeDimensionVue ref="timeDimensionVueRef" v-if="checkPermi(['report:dataOverview:timeDimensionVue'])" />
  </div>
</template>

<script setup name="Index">
const version = ref("3.4.0");
import {
  selectTeamTypeData,
} from "@/api/report/dataOverview";
import { numFilter, bankNumFilter } from "@/utils/common.js";
import DataOverview from "../views/report/dataOverview/page/DataOverview.vue";
import assetDimensionVue from "../views/report/dataOverview/page/assetDimension.vue";
import institutionalVue from "../views/report/dataOverview/page/institutional.vue";
import timeDimensionVue from "../views/report/dataOverview/page/timeDimension.vue";
import { checkPermi } from "@/utils/permission";

function goTarget(url) {
  window.open(url, "__blank");
}
//全局参数
const router = useRouter();
const { proxy } = getCurrentInstance();
//概览数据
const dataList = ref({});
//类型机构数据
const typeList = ref([]);
//资产总金额
const assestMoney = ref(0);
//已委案总数额
const finAssestMoney = ref(0);
//未委案数额
const notAssestMoney = ref(0);







// 导出
function handleDowlLoad() {
  proxy.downloadforjson('/caseManage/data/overview/export', typeList.value, `各类型机构数据_${+new Date()}.xlsx`)
}
getTeamTypeData();
// 获取各类型机构数据统计
function getTeamTypeData() {
  selectTeamTypeData().then((res) => {
    typeList.value = res.data;
  });
}

onMounted(() => {

});
</script>

<style scoped lang="scss">
.data-table {
  padding-bottom: 20px;
}

.home {
  blockquote {
    padding: 10px 20px;
    margin: 0 0 20px;
    font-size: 17.5px;
    border-left: 5px solid #eee;
  }

  hr {
    margin-top: 20px;
    margin-bottom: 20px;
    border: 0;
    border-top: 1px solid #eee;
  }

  .col-item {
    margin-bottom: 20px;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans",
  "Helvetica Neue",
  Helvetica,
  Arial,
  sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h4 {
    margin-top: 0px;
  }

  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 100;
  }

  p {
    margin-top: 10px;

    b {
      font-weight: 700;
    }
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }
}


</style>
