<template>
  <div class="app-container">
    <div class="img-box mb20">
      <img src="@/assets/images/court.png" />
    </div>
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      v-show="showSearch"
    >
      <el-form-item label="法院名称" prop="courtName">
        <el-input
          v-model="queryParams.courtName"
          clearable
          @keyup.enter="handleQuery"
          placeholder="输入搜索关键词"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="时间范围" prop="timeRange">
        <el-date-picker
          style="width: 240px"
          v-model="queryParams.timeRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="antiShake(resetQuery)"
          >重置</el-button
        >
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb10 height32">
      <el-col :span="2.5" class="mr10">
        <el-button
          v-hasPermi="['ranking:courtRank:batchexport']"
          type="primary"
          plain
          @click="handleBatchExport()"
          >批量导出</el-button
        >
      </el-col>

      <right-toolbar
        v-model:showSearch="showSearch"
        @queryTable="getList"
        :columns="columns"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="dataList"
      ref="multipleTableRef"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="44px" align="right" />
      <el-table-column
        label="综合排名"
        align="center"
        key="id"
        prop="id"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="法院名称"
        align="center"
        key="courtName"
        prop="courtName"
        :width="250"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="立案数量"
        align="center"
        key="liannum"
        prop="liannum"
        show-overflow-tooltip
        v-if="columns[2].visible"
      />
      <el-table-column
        label="立案金额"
        align="center"
        key="lianmoney"
        prop="lianmoney"
        show-overflow-tooltip
        v-if="columns[3].visible"
      />
      <el-table-column
        label="开庭数量"
        align="center"
        key="kaitingnum"
        prop="kaitingnum"
        show-overflow-tooltip
        v-if="columns[4].visible"
      />
      <el-table-column
        label="开庭金额"
        align="center"
        key="kaitingmoney"
        prop="kaitingmoney"
        show-overflow-tooltip
        v-if="columns[5].visible"
      />
      <el-table-column
        label="执行数量"
        align="center"
        key="zhixingnum"
        prop="zhixingnum"
        show-overflow-tooltip
        v-if="columns[6].visible"
      />
      <el-table-column
        label="执行金额"
        align="center"
        key="zhixingmoney"
        prop="zhixingmoney"
        show-overflow-tooltip
        v-if="columns[7].visible"
      />
      <el-table-column
        label="保全数量"
        align="center"
        key="baoquannum"
        prop="baoquannum"
        show-overflow-tooltip
        v-if="columns[8].visible"
      />
      <el-table-column
        label="保全金额"
        align="center"
        key="baoquanmoney"
        prop="baoquanmoney"
        show-overflow-tooltip
        v-if="columns[9].visible"
      />
      <el-table-column
        label="领款数量"
        align="center"
        key="lingkuannum"
        prop="lingkuannum"
        show-overflow-tooltip
        v-if="columns[10].visible"
      />
      <el-table-column
        label="领款金额"
        align="center"
        key="lingkuanmoney"
        prop="lingkuanmoney"
        show-overflow-tooltip
        v-if="columns[11].visible"
      />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="CourtRank">
const { proxy } = getCurrentInstance();

const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);
const dataList = ref([]);
const selectedArr = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  courtName: undefined,
  timeRange: undefined,
});
const rangFields = ["timeRange"]; //范围字段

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

//批量导出
function handleBatchExport() {}

// 列表数据选择
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

//获取列表
function getList() {
  loading.value = true;
  setTimeout(() => {
    total.value = 20;
    dataList.value = [
       {
        id: 1,
        courtName: "北京市第一中级人民法院",
        liannum:1524524.00,
        lianmoney: 1000000.00,
        lianfangnum: 45552,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:1205,
        lingkuanmoney: 100000.00,
      },
      {
        id: 2,
        courtName: "广东省广州市中级人民法院",
        liannum:1024524.00,
        lianmoney: 1000000.00,
        lianfangnum: 35552,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:905,
        lingkuanmoney: 100000.00,
      },
      {
        id: 3,
        courtName: "广东省高级人民法院",
        liannum:924524.00,
        lianmoney: 1000000.00,
        lianfangnum: 25552,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:805,
        lingkuanmoney: 100000.00,
      },
      {
        id: 4,
        courtName: "山东省东营市中级人民法院",
        liannum:704524.00,
        lianmoney: 1000000.00,
        lianfangnum: 15552,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:705,
        lingkuanmoney: 100000.00,
      },
      {
        id: 5,
        courtName: "河南省商丘市中级人民法院",
        liannum:52828.00,
        lianmoney: 1000000.00,
        lianfangnum: 9552,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:605,
        lingkuanmoney: 100000.00,
      },
      {
        id: 6,
        courtName: "天津市第二中级人民法院",
        liannum:50024.00,
        lianmoney: 1000000.00,
        lianfangnum: 8552,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:605,
        lingkuanmoney: 100000.00,
      },
      {
        id: 7,
        courtName: "吉林省吉林市中级人民法院分院",
        liannum:44524.00,
        lianmoney: 1000000.00,
        lianfangnum: 7552,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:1205,
        lingkuanmoney: 100000.00,
      },
      {
        id: 8,
        courtName: "浙江省绍兴市中级人民法院",
        liannum:44524.00,
        lianmoney: 1000000.00,
        lianfangnum: 452,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:45,
        lingkuanmoney: 100000.00,
      },
      {
        id: 9,
        courtName: "福建省福州市中级人民法院",
        liannum:524.00,
        lianmoney: 1000000.00,
        lianfangnum: 232,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:45,
        lingkuanmoney: 100000.00,
      },
      {
        id: 10,
        courtName: "上海市高级人民法院",
        liannum:124.00,
        lianmoney: 1000000.00,
        lianfangnum: 452,
        lianfangmoney: 1000000.00,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum:45,
        lingkuanmoney: 100000.00,
      },
    ];
    loading.value = false;
  }, 500);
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
  handleQuery();
}
</script>

<style lang="scss" scoped>
.img-box{
  width: 100%;
  height: 684px;
  img{
    width: 100%;
    height: 100%;
  }
}
</style>

