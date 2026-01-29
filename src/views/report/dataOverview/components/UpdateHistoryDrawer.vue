<template>
  <el-drawer v-model="drawerVisible" title="更新历史" size="75%" direction="rtl" :close-on-click-modal="false">
    <div class="drawer-content">
      <!-- 查询表单 -->
      <el-form :model="queryParams" :inline="true" label-width="150px">
        <el-form-item label="机构类型">
          <el-select v-model="queryParams.orgType" placeholder="请选择" clearable style="width: 200px">
            <el-option label="催收机构" value="催收机构" />
            <el-option label="催收机构" value="催收机构" />
          </el-select>
        </el-form-item>
        <el-form-item label="机构机构">
          <el-select v-model="queryParams.orgCode" placeholder="请选择" clearable style="width: 200px">
            <el-option label="A机构" value="A" />
            <el-option label="B机构" value="B" />
          </el-select>
        </el-form-item>
        <el-form-item label="机构名称">
          <el-input v-model="queryParams.orgName" placeholder="请输入搜索关键词" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="更新剩余本金时间">
          <el-date-picker v-model="queryParams.updateTimeRange" type="monthrange" range-separator="-"
            start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM" style="width: 200px" />
        </el-form-item>
        <el-form-item label="更新人">
          <el-input v-model="queryParams.updateBy" placeholder="请输入搜索关键词" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="更新时间">
          <el-date-picker v-model="queryParams.updateDateRange" type="monthrange" range-separator="-"
            start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM" style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="primary" @click="handleQuery">查询</el-button>
        </el-form-item>
      </el-form>

      <!-- 列表 -->
      <el-table v-loading="loading" :data="dataList" border style="margin-top: 20px">
        <el-table-column label="机构类型" align="center" prop="orgType" />
        <el-table-column label="机构名称" align="center" prop="orgName" />
        <el-table-column label="更新剩余本金时间" align="center" prop="updateBalanceTime" width="150">
          <template #default="{ row }">
            {{ row.updateBalanceTime || "--" }}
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

// 抽屉显示状态
const drawerVisible = ref(false);

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  orgType: undefined,
  orgCode: undefined,
  orgName: undefined,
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

// 获取列表数据
function getList() {
  loading.value = true;
  // TODO: 调用接口获取数据
  // 模拟数据
  setTimeout(() => {
    dataList.value = [
      {
        orgType: "催收机构-催收机构",
        orgName: "A机构",
        updateBalanceTime: "2025-10-14 14:00:00",
        updateReason: "按实际内容显示",
        updateBy: "张三",
        updateTime: "2025-10-13 14:00:00",
      },
      {
        orgType: "催收机构-催收机构",
        orgName: "B机构",
        updateBalanceTime: "2025-10-14 14:00:00",
        updateReason: "按实际内容显示",
        updateBy: "张三",
        updateTime: "2025-10-13 14:00:00",
      },
      {
        orgType: "催收机构-催收机构",
        orgName: "B机构",
        updateBalanceTime: "2025-10-14 14:00:00",
        updateReason: "按实际内容显示",
        updateBy: "张三",
        updateTime: "2025-10-13 14:00:00",
      },
      {
        orgType: "催收机构-催收机构",
        orgName: "B机构",
        updateBalanceTime: "2025-10-14 14:00:00",
        updateReason: "按实际内容显示",
        updateBy: "张三",
        updateTime: "2025-10-13 14:00:00",
      },
    ];
    total.value = 4;
    loading.value = false;
  }, 500);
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
    orgName: undefined,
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
