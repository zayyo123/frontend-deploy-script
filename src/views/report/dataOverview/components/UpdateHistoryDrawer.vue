<template>
  <el-drawer v-model="drawerVisible" title="更新历史" size="75%" direction="rtl" :close-on-click-modal="false">
    <div class="drawer-content">
      <!-- 查询表单 -->
      <el-form :model="queryParams" :inline="true" label-width="150px">
        <el-form-item class="mar0" label="机构类别">
          <el-select style="width: 260px" v-model="queryParams.teamLevelType" placeholder="请选择" @focus="getTeamOptions"
            @change="changeCategory" clearable>
            <el-option v-for="(item, index) in teamOptions" :key="index" :label="item.teamType"
              :value="item.teamType" />
          </el-select>
          <el-select v-model="queryParams.teamType" style="width: 260px" placeholder="请选择" clearable>
            <el-option v-for="(item, index) in lawyerOptions" :key="index" :label="item" :value="item"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="机构名称">
          <el-input v-model="queryParams.teamName" placeholder="请输入搜索关键词" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="更新剩余本金时间">
          <el-date-picker v-model="queryParams.updateTimeRange" type="daterange" range-separator="-"
            start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" style="width: 250px" />
        </el-form-item>
        <el-form-item label="更新人">
          <el-input v-model="queryParams.updateBy" placeholder="请输入搜索关键词" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="更新时间">
          <el-date-picker v-model="queryParams.updateDateRange" type="daterange" range-separator="-"
            start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" style="width: 250px" />
        </el-form-item>
        <el-form-item>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="primary" @click="handleQuery">查询</el-button>
        </el-form-item>
      </el-form>

      <!-- 列表 -->
      <el-table v-loading="loading" :data="dataList" border style="margin-top: 20px">
        <el-table-column label="机构类型" align="center" prop="teamCategory" />
        <el-table-column label="机构名称" align="center" prop="teamName" />
        <el-table-column label="报表时间" align="center" prop="reportTime" width="150">
          <template #default="{ row }">
            {{ row.reportTime || "--" }}
          </template>
        </el-table-column>
        <el-table-column label="更新剩余本金时间" align="center" prop="updatePrincipalTime" width="150">
          <template #default="{ row }">
            {{ row.updatePrincipalTime || "--" }}
          </template>
        </el-table-column>
        <el-table-column label="更新原因" align="center" prop="updateReason" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.updateReason || "--" }}
          </template>
        </el-table-column>
        <el-table-column label="更新人" align="center" prop="updateBy">
          <template #default="{ row }">
            {{ row.updateBy || "--" }}
          </template>
        </el-table-column>
        <el-table-column label="更新时间" align="center" prop="updateTime" width="180">
          <template #default="{ row }">
            {{ row.updateTime || "--" }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize" :autoScroll="false" @pagination="getList" />
    </div>

    <template #footer>
      <el-button @click="drawerVisible = false">关闭</el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, reactive } from "vue";
import { selectUpdatePrincipalHistory } from "@/api/report/dataOverview.js";
import { selectDictData } from "@/api/team/team";

// 抽屉显示状态
const drawerVisible = ref(false);

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  orgType: undefined,
  orgCode: undefined,
  teamName: undefined,
  updateTimeRange: [],
  updateBy: undefined,
  updateDateRange: [],
});

// 列表数据
const dataList = ref([]);
const total = ref(0);
const loading = ref(false);

// 打开抽屉
function open() {
  drawerVisible.value = true;
  resetQuery();
  getList();
}
const teamOptions = ref([]);
const lawyerOptions = ref([]);

//获取机构名称
function getTeamOptions(val) {
  selectDictData()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => { });
}
getTeamOptions();

// 处理机构下拉
const changeCategory = (value) => {
  if (value) {
    resetTeamTree();
    const lawyerArr = teamOptions.value.filter((item) => item.teamType == value);
    lawyerArr.forEach((item) => {
      lawyerOptions.value = item.categoryList;
    });
  } else {
    resetTeamTree();
  }
};
const resetTeamTree = () => {
  lawyerOptions.value = [];
  queryParams.value.teamType = undefined;
};

// 获取列表数据
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  if (Array.isArray(req.updateTimeRange) && req.updateTimeRange.length > 0) {
    req.updatePrincipalTime1 = req.updateTimeRange[0]
    req.updatePrincipalTime2 = req.updateTimeRange[1]
  }
  delete req.updateTimeRange;
  if (Array.isArray(req.updateDateRange) && req.updateDateRange.length > 0) {
    req.updateTime1 = req.updateDateRange[0]
    req.updateTime2 = req.updateDateRange[1]
  }
  delete req.updateDateRange;
  selectUpdatePrincipalHistory(req).then(res => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => {
    loading.value = false;
  })
}

// 查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

// 重置
function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    orgType: undefined,
    orgCode: undefined,
    teamName: undefined,
    updateTimeRange: [],
    updateBy: undefined,
    updateDateRange: [],
  };
  getList();
}

// 暴露方法
defineExpose({
  open,
});
</script>

<style scoped lang="scss">
.drawer-content {
  padding: 0 20px;

  :deep(.el-form) {
    margin-bottom: 20px;
  }
}
</style>
