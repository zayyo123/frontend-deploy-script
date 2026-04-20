<template>
  <div class="preset-container">
    <el-row class="mb10">
      <el-button
        v-hasPermi="['serviceFee:teamSettlementConfig:preset:add']"
        type="primary"
        @click="handleAdd"
      >
        新增预设方案
      </el-button>
    </el-row>
    <!-- 表格内容 -->
    <div v-loading="listLoading">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column prop="configName" label="预设方案名称" />
        <el-table-column prop="solutionType" label="方案类型" align="center" />
        <el-table-column label="费率设置条数" align="center">
          <template #default="{ row }">
            {{ row.rateRules ? row.rateRules.length : 0 }}
          </template>
        </el-table-column>
        <el-table-column label="补充费用条数" align="center">
          <template #default="{ row }">
            {{ row.extraFees ? row.extraFees.length : 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" />
        <el-table-column prop="updateBy" label="更新人" />
        <el-table-column label="修改记录" align="center">
          <template #default="{ row }">
            <el-button
              v-hasPermi="['serviceFee:teamSettlementConfig:preset:check']"
              type="primary"
              link
              @click="handleViewHistory(row)"
            >
              查看
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-hasPermi="['serviceFee:teamSettlementConfig:preset:set']"
              type="primary"
              link
              @click="handleSetFeeRate(row)"
            >
              设置
            </el-button>
            <el-button
              v-hasPermi="['serviceFee:teamSettlementConfig:preset:delete']"
              type="danger"
              link
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <pagination
        v-if="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="handlePagination"
      />
    </div>

    <!-- 设置费率抽屉 -->
    <rate-drawer ref="rateDrawerRef" @refresh="loadList" />

    <!-- 修改记录抽屉 -->
    <change-log-drawer ref="changeLogDrawerRef" />
  </div>
</template>

<script setup>
import { ref, onMounted, getCurrentInstance } from "vue";
import {
  teamSettlementConfigList,
  configDel,
} from "@/api/serviceFee/teamSettlementConfig";
import Pagination from "@/components/Pagination/index.vue";
import RateDrawer from "./drawer/rateDrawer.vue";
import ChangeLogDrawer from "./drawer/changeLogDrawer.vue";

const { proxy } = getCurrentInstance();

const listLoading = ref(false);
const tableData = ref([]);
const total = ref(0);
const rateDrawerRef = ref(null);
const changeLogDrawerRef = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  configType: 1, // 预设方案
});

// 加载列表
function loadList() {
  listLoading.value = true;
  teamSettlementConfigList(queryParams.value)
    .then((res) => {
      if (res.code === 200 && res.rows) {
        tableData.value = res.rows;
        total.value = res.total || 0;
      } else {
        tableData.value = [];
        total.value = 0;
      }
    })
    .catch((error) => {
      console.error("加载预设方案列表失败:", error);
      tableData.value = [];
      total.value = 0;
    })
    .finally(() => {
      listLoading.value = false;
    });
}

// 新增预设方案
function handleAdd() {
  rateDrawerRef.value?.open(
    [],
    null,
    "add",
    [],
    true,
    queryParams.value.configType,
  );
}

// 设置费率
function handleSetFeeRate(row) {
  rateDrawerRef.value?.open(
    [row],
    row.id,
    "edit",
    [],
    true,
    queryParams.value.configType,
  );
}

// 查看修改记录
function handleViewHistory(row) {
  if (row.id) {
    changeLogDrawerRef.value?.open(row.id);
  } else {
    proxy.$modal.msgWarning("无法查看修改记录，缺少配置ID");
  }
}

// 删除
function handleDelete(row) {
  proxy.$modal
    .confirm("是否确认删除该预设方案?")
    .then(() => {
      configDel({ id: row.id })
        .then((res) => {
          if (res.code === 200) {
            proxy.$modal.msgSuccess("删除成功");
            loadList();
          } else {
            proxy.$modal.msgError(res.msg || "删除失败");
          }
        })
        .catch((error) => {
          console.error("删除失败:", error);
          proxy.$modal.msgError("删除失败");
        });
    })
    .catch(() => {
      // 用户取消删除
    });
}

// 分页变化
function handlePagination({ page, limit }) {
  queryParams.value.pageNum = page;
  queryParams.value.pageSize = limit;
  loadList();
}

// 初始化加载列表
onMounted(() => {
  loadList();
});
</script>

<style lang="scss" scoped></style>
