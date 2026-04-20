<template>
  <el-drawer
    v-model="drawerVisible"
    title="修改记录"
    :size="1200"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="drawer-content">
      <el-table :data="tableData" border v-loading="loading" stripe>
        <el-table-column
          label="变更时间"
          prop="createTime"
          width="180"
          align="center"
        />

        <el-table-column label="变更前数据" min-width="300" align="left">
          <template #default="{ row }">
            <div v-if="row.fieldChanges && row.fieldChanges.length > 0" class="config-detail">
              {{ formatConfigDetail(row, 'before') }}
            </div>
            <span v-else class="empty-text">-</span>
          </template>
        </el-table-column>

        <el-table-column label="变更后数据" min-width="300" align="left">
          <template #default="{ row }">
            <div v-if="row.fieldChanges && row.fieldChanges.length > 0" class="config-detail">
              {{ formatConfigDetail(row, 'after') }}
            </div>
            <span v-else class="empty-text">-</span>
          </template>
        </el-table-column>

        <el-table-column
          label="变更人"
          prop="operator"
          width="120"
          align="center"
        />

        <el-table-column
          label="备注"
          prop="remark"
          min-width="200"
          align="center"
          show-overflow-tooltip
        />
      </el-table>

      <Pagination
        v-if="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handlePagination"
      />
    </div>
  </el-drawer>
</template>

<script setup>
import { ref, reactive } from "vue";
import { configChangeLog } from "@/api/serviceFee/teamSettlementConfig";
import Pagination from "@/components/Pagination";

const drawerVisible = ref(false);
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const currentId = ref(null);

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
});

// 打开抽屉
function open(id) {
  currentId.value = id;
  drawerVisible.value = true;
  resetQuery();
  loadData();
}

// 加载数据
async function loadData() {
  if (!currentId.value) return;

  loading.value = true;
  try {
    const res = await configChangeLog(currentId.value);
    console.log(res)
    if (res.code === 200) {
      tableData.value = res.rows || [];
      total.value = res.total || 0;
    }
  } catch (error) {
    console.error("加载修改记录失败:", error);
  } finally {
    loading.value = false;
  }
}

// 分页回调
function handlePagination() {
  loadData();
}

// 重置查询参数
function resetQuery() {
  queryParams.pageNum = 1;
  queryParams.pageSize = 10;
  tableData.value = [];
  total.value = 0;
}

// 格式化配置详情
function formatConfigDetail(row, type) {
  if (type === 'before') {
    return row.fieldChanges
      .map(change => `${change.fieldName}: ${change.oldValue}`)
      .join('\n');
  } else {
    return row.fieldChanges
      .map(change => `${change.fieldName}: ${change.newValue}`)
      .join('\n');
    
  }
}

// 暴露方法给父组件
defineExpose({
  open,
});
</script>

<style lang="scss" scoped>
.drawer-content {
  padding: 0 20px;

  .config-detail {
    white-space: pre-wrap;
    word-break: break-all;
    text-align: left;
    line-height: 1.8;
    font-size: 13px;
    color: #606266;
    padding: 8px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }

  .empty-text {
    color: #909399;
  }

  :deep(.el-table) {
    .el-table__cell {
      padding: 12px 0;
    }
  }
}
</style>
