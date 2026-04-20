<template>
  <el-drawer
    v-model="drawerVisible"
    direction="rtl"
    size="80%"
    append-to-body
    close-on-press-escape
    :before-close="handleClose"
  >
    <template #header>
      <div class="drawer-header">
        <span>历史持案</span>
        <el-tooltip effect="light" placement="bottom-start">
          <div class="header-question">
            <svg-icon class="hint-item" icon-class="question" />
          </div>
          <template #content>
            <div class="info-tip">
              <p>展示数据抓取时间的案件数据</p>
            </div>
          </template>
        </el-tooltip>
      </div>
    </template>

    <el-table :data="dataList" v-loading="loading">
      <el-table-column
        prop="dataCaptureTime"
        label="数据抓取时间"
        align="center"
      />
      <el-table-column prop="caseId" label="案件ID" align="center" />
      <el-table-column prop="orgName" label="机构名称" align="center" />
      <el-table-column
        prop="entrustingCaseBatchNum"
        label="委案批次号"
        align="center"
      />
      <el-table-column
        prop="remainingDebtTotal"
        label="剩余应还债权总额"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.remainingDebtTotal || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="remainingPrincipal"
        label="剩余债权本金"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.remainingPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="entrustingCaseDate"
        label="委案日期"
        align="center"
      />
      <el-table-column
        prop="returnCaseDate"
        label="退案日期"
        align="center"
      />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-drawer>
</template>

<script setup>
import { getCurrentInstance } from "vue";
import { getHistoryCaseHoldList } from "@/api/assets/casemanage";

const { proxy } = getCurrentInstance();

const drawerVisible = ref(false);
const loading = ref(false);
const total = ref(0);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: ""
});
const dataList = ref([]);

// 获取历史持案列表
function getList() {
  if (!queryParams.value.caseId) {
    return;
  }
  loading.value = true;
  getHistoryCaseHoldList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows || [];
      total.value = res.total || 0;
    })
    .catch((err) => {
      console.error("获取历史持案列表失败:", err);
      proxy.$modal.msgError("获取历史持案列表失败");
    })
    .finally(() => {
      loading.value = false;
    });
}

// 打开抽屉
function open(row) {
  queryParams.value.caseId = row.caseId;
  queryParams.value.pageNum = 1;
  drawerVisible.value = true;
  getList();
}

// 关闭抽屉
function handleClose() {
  drawerVisible.value = false;
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: ""
  };
  dataList.value = [];
}

defineExpose({
  open
});
</script>

<style lang="scss" scoped>
.drawer-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-question {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
}

.hint-item {
  font-size: 18px;
  color: var(--theme);
}

.info-tip {
  border: unset;
  p {
    margin: 0;
  }
}
</style>
