<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      v-show="showSearch"
    >
      <el-form-item label="律所名称" prop="courtName">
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
          v-hasPermi="['ranking:lawyerRank:batchexport']"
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
        key="paiming"
        prop="paiming"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="律所名称"
        align="center"
        key="courtName"
        prop="courtName"
        show-overflow-tooltip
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

<script setup name="LawyerRank">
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
    dataList.value = [];
    for (let i = 0; i < 20; i++) {
      dataList.value.push({
        paiming: i + 1,
      });
    }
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

<style scoped></style>
