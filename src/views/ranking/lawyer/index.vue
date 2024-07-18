<template>
  <div class="app-container">
    <div class="echart-area">
      <div class="echart-area-left">
        <ChinaMap ref="ChinaMapRef" />
      </div>
      <div class="rankingInfo-box">
        <div class="box-top">
          <div class="top-title">律所排名</div>
          <div class="top-tab">
            <el-radio-group v-model="tabsValue">
              <el-radio-button :label="0">回款金额</el-radio-button>
              <el-radio-button :label="1">立案数量</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        <hr style="background-color: #ebeef5" />
        <ul class="box-bottom" v-loading="tabsLoading">
          <div v-show="tabsValue == 0" style="width: 100%; text-align: right">
            单位：万元
          </div>
          <li v-for="(item, index) in tabsValue == 0
            ? sortAmount(tabsInfoData)
            : sortNumber(tabsInfoData)" :key="item.id">
            <div>
              <span :style="{ backgroundColor: index + 1 <= 3 ? '#F75A5B' : '#409EFF' }" class="sequence-box">{{
                tableRowIndex(tabsParams, index + 1) }}</span>
              <span>{{ item.name }}</span>
            </div>
            <span v-if="tabsValue == 1">{{ item.registerNumber }}/件</span>
            <span v-else>{{
              item.collectionAmount == null
                ? "0.00"
                : Number(item.collectionAmount).toFixed(2)
            }}</span>
          </li>
        </ul>

        <pagination v-show="tabsTotal > 0" :total="tabsTotal" layout="prev, pager, next" :background="false"
          :autoScroll="false" v-model:page="tabsParams.pageNum" v-model:limit="tabsParams.pageSize"
          @pagination="getTeamRanking" />
      </div>
    </div>
    <el-form :model="queryParams" ref="queryRef" inline v-show="showSearch">
      <el-form-item label="律所名称" prop="name">
        <el-input v-model="queryParams.name" clearable @keyup.enter="handleQuery" placeholder="输入搜索关键词"
          style="width: 240px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="mb10 opreation-area height32">
      <div class="mr10">
        <el-button v-hasPermi="['ranking:lawyerRank:batchexport']" type="primary" plain
          @click="handleBatchExport">批量导出</el-button>
      </div>

      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </div>

    <el-table v-loading="loading" :data="tabsValue == 0 ? sortAmount(dataList) : sortNumber(dataList)"
      ref="multipleTableRef" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="44px" align="right" />
      <el-table-column label="综合排名" align="center" v-if="columns[0].visible">
        <template #default="{ $index }">
          <span>{{ tableRowIndex(queryParams, $index + 1) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="律所名称" align="center" key="name" prop="name" :width="250" v-if="columns[1].visible" />
      <el-table-column label="立案数量" align="center" key="registerNumber" prop="registerNumber" show-overflow-tooltip
        v-if="columns[2].visible" />
      <el-table-column label="立案金额" align="center" key="registerMoney" prop="registerMoney" show-overflow-tooltip
        v-if="columns[3].visible" />
      <el-table-column label="开庭数量" align="center" key="openHallNumber" prop="openHallNumber" show-overflow-tooltip
        v-if="columns[4].visible" />
      <el-table-column label="开庭金额" align="center" key="openHallMoney" prop="openHallMoney" show-overflow-tooltip
        v-if="columns[5].visible" />
      <el-table-column label="执行数量" align="center" key="executeNumber" prop="executeNumber" show-overflow-tooltip
        v-if="columns[6].visible" />
      <el-table-column label="执行金额" align="center" key="executeMoney" prop="executeMoney" show-overflow-tooltip
        v-if="columns[7].visible" />
      <el-table-column label="保全数量" align="center" key="saveDamageNumber" prop="saveDamageNumber" show-overflow-tooltip
        v-if="columns[8].visible" />
      <el-table-column label="保全金额" align="center" key="saveDamageMoney" prop="saveDamageMoney" show-overflow-tooltip
        v-if="columns[9].visible" />
      <el-table-column label="领款数量" align="center" key="drawMoneyNumber" prop="drawMoneyNumber" show-overflow-tooltip
        v-if="columns[10].visible" />
      <el-table-column label="领款金额" align="center" key="drawMoney" prop="drawMoney" show-overflow-tooltip
        v-if="columns[11].visible" />
    </el-table>

    <pagination v-show="total > 0" :total="total" :autoScroll="false" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup>
import ChinaMap from '@/components/ChinaMap';
import { TeamRanking, downTeamRanking } from "@/api/ranking/lawyer";
import { ElLoading } from "element-plus";
const { proxy } = getCurrentInstance();

const loading = ref(false);
const tabsLoading = ref(false);
const showSearch = ref(true);
const total = ref(0);

const tabsValue = ref(0);

const tabsInfoData = ref([]);

const dataList = ref([]);
const selectedArr = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  name: undefined,
});

const tabsParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const tabsTotal = ref(0);

// 列显隐信息
const columns = ref([
  { key: 0, label: `综合排名`, visible: true },
  { key: 1, label: `法院名称`, visible: true },
  { key: 2, label: `立案数量`, visible: true },
  { key: 3, label: `立案金额`, visible: true },
  { key: 4, label: `开庭数量`, visible: true },
  { key: 5, label: `开庭金额`, visible: true },
  { key: 6, label: `执行数量`, visible: true },
  { key: 7, label: `执行金额`, visible: true },
  { key: 8, label: `保全数量`, visible: true },
  { key: 9, label: `保全金额`, visible: true },
  { key: 10, label: `领款数量`, visible: true },
  { key: 11, label: `领款金额`, visible: true },
]);

const sortAmount = computed(() => (value) => {
  value = value.sort((a, b) => {
    return b.collectionAmount - a.collectionAmount;
  });
  return value;
});

const sortNumber = computed(() => (value) => {
  value = value.sort((a, b) => {
    return b.registerNumber - a.registerNumber;
  });
  return value;
});

// 获取律所排序数据
const getTeamRanking = () => {
  tabsLoading.value = true;
  TeamRanking(tabsParams.value)
    .then((res) => {
      tabsInfoData.value = res.rows;
      tabsTotal.value = res.total;
    })
    .finally(() => {
      tabsLoading.value = false;
    });
};
getTeamRanking();

const tableRowIndex = (queryParams, index) => {
  const query = JSON.parse(JSON.stringify(queryParams));
  return (query.pageNum - 1) * query.pageSize + index;
};

//批量导出
function handleBatchExport() {
  const loading = ElLoading.service({
    lock: true,
    text: "正在下载",
    background: "rgba(0, 0, 0, 0.7)",
  });
  downTeamRanking(queryParams.value)
    .then((res) => {
      const link = document.createElement("a");
      const blob = new Blob([res]);
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute("download", `律所排序表${+new Date()}.xlsx`);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    })
    .finally(() => {
      loading.close();
    });
}

// 列表数据选择
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

//获取列表
function getList() {
  loading.value = true;
  TeamRanking(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置搜索
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    name: undefined,
  };
  handleQuery();
}
onMounted(() => {
  const reqForm = { pageNum: 1, pageSize: 10 }
  TeamRanking(reqForm).then((res) => {
    const data = res.rows.map((item) => ({
      ...item, count: item.registerNumber,
      longitude: item.longitudeAtitudeStart,
      address: item.outsideAddress,
      title: `${item.name} (${item.registerNumber}件)`
    }))
    proxy.$refs['ChinaMapRef'].createMap(data)
  })
})

</script>

<style lang="scss" scoped>
.img-box {
  width: 100%;
  height: 684px;

  img {
    width: 100%;
    height: 100%;
  }
}

.echart-area {
  display: flex;
  padding: 0 5% 0;
  justify-content: space-between;

  .echart-area-left {
    width: 60%;
    height: 580px;
    overflow: hidden;
  }
}

.opreation-area {
  position: relative;

  .top-right-btn {
    top: 0;
  }
}

.rankingInfo-box {
  width: 400px;
  box-shadow: 0px 2px 4px 1px rgba(171, 186, 223, 0.2);

  .box-top {
    padding: 18px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .top-title {
      position: relative;
      color: #333;
      font-size: 16px;

      &::before {
        content: "";
        position: absolute;
        left: -10px;
        top: 1px;
        width: 3px;
        height: 20px;
        background-color: #409eff;
        border-radius: 5px;
      }
    }
  }

  .box-bottom {
    padding: 20px 20px 0px;
    display: flex;
    flex-direction: column;
    gap: 20px;

    li {
      display: flex;
      justify-content: space-between;
      color: #333;
      list-style: none;

      .sequence-box {
        display: inline-block;
        text-align: center;
        line-height: 20px;
        font-size: 12px;
        width: 20px;
        height: 20px;
        color: #fff;
        border-radius: 5px;
        margin-right: 6px;
      }
    }
  }
}
</style>
