<template>
  <div class="month-set-container">
    <el-row :gutter="20">
      <!-- 左侧机构树 -->
      <el-col :span="6">
        <div class="tree-container">
          <el-input
            v-model="filterText"
            placeholder="请输入机构"
            clearable
            prefix-icon="Search"
            class="tree-search"
          />

          <el-tree
            ref="treeRef"
            v-loading="businessLoading"
            :data="filteredTreeData"
            :props="treeProps"
            node-key="id"
            show-checkbox
            highlight-current
            default-expand-all
            :filter-node-method="filterNode"
            @check="handleCheck"
          >
            <template #default="{ node }">
              <span class="custom-tree-node">
                <span>{{ node.label }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </el-col>

      <!-- 右侧内容区域 -->
      <el-col :span="18">
        <!-- 筛选表单 -->
        <el-card shadow="never" class="filter-card">
          <el-form :model="queryParams" :inline="true">
            <el-form-item label="月份区间：">
              <el-date-picker
                v-model="monthRange"
                type="monthrange"
                range-separator="至"
                start-placeholder="开始月份"
                end-placeholder="结束月份"
                format="YYYY-MM"
                value-format="YYYY-MM"
                style="width: 300px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleQuery">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 表格卡片 -->
        <el-card shadow="never" style="margin-top: 20px">
          <template #header>
            <div class="header-content">
              <span v-if="selectedOrganizations.length > 0">
                已选择 {{ selectedOrganizations.length }} 个机构
              </span>
              <span v-else>请选择机构</span>
              <div class="header-buttons">
                <el-button
                  v-if="
                    selectedOrganizations.length > 0 &&
                    checkPermi(['serviceFee:teamSettlementConfig:month:add'])
                  "
                  type="primary"
                  @click="handleAdd"
                >
                  新增设置
                </el-button>
                <el-button
                  v-if="
                    selectedOrganizations.length > 0 &&
                    checkPermi([
                      'serviceFee:teamSettlementConfig:month:batchSet',
                    ])
                  "
                  type="primary"
                  @click="handleBatchSetFeeRate"
                >
                  批量设置
                </el-button>
              </div>
            </div>
          </template>

          <!-- 表格内容 -->
          <div v-loading="listLoading">
            <el-table
              v-if="selectedOrganizations.length > 0"
              ref="tableRef"
              :data="tableData"
              stripe
              style="width: 100%"
              @selection-change="handleSelectionChange"
            >
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column
                prop="configMonth"
                label="月份"
                width="120"
                align="center"
              />
              <el-table-column
                prop="teamName"
                label="机构名称"
                min-width="180"
              />
              <el-table-column label="费率" min-width="300" align="center">
                <template #default="{ row }">
                  <div
                    v-if="row.rateRules && row.rateRules.length > 0"
                    class="rate-detail"
                  >
                    {{ formatRateRules(row.rateRules) }}
                  </div>
                  <span v-else>-</span>
                </template>
              </el-table-column>
              <el-table-column
                prop="updateTime"
                label="更新时间"
                width="180"
                align="center"
              />
              <el-table-column
                prop="updateBy"
                label="更新人"
                width="120"
                align="center"
              />
              <el-table-column label="修改记录" width="100" align="center">
                <template #default="{ row }">
                  <el-button
                    v-hasPermi="['serviceFee:teamSettlementConfig:month:check']"
                    type="primary"
                    link
                    @click="handleViewHistory(row)"
                  >
                    查看
                  </el-button>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100" align="center">
                <template #default="{ row }">
                  <el-switch
                    v-hasPermi="[
                      'serviceFee:teamSettlementConfig:month:status',
                    ]"
                    v-model="row.status"
                    :active-value="1"
                    :inactive-value="0"
                    @change="handleStatusChange(row)"
                  />
                </template>
              </el-table-column>
              <el-table-column
                label="操作"
                width="120"
                align="center"
                fixed="right"
              >
                <template #default="{ row }">
                  <el-button
                    v-hasPermi="['serviceFee:teamSettlementConfig:month:set']"
                    type="primary"
                    link
                    @click="handleSetFeeRate(row)"
                  >
                    设置费率
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-empty
              v-else-if="!listLoading"
              description="请在左侧选择机构"
              :image-size="200"
            />

            <!-- 分页 -->
            <pagination
              v-if="selectedOrganizations.length > 0 && total > 0"
              :total="total"
              v-model:page="queryParams.pageNum"
              v-model:limit="queryParams.pageSize"
              @pagination="handlePagination"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 设置费率抽屉 -->
    <rate-drawer ref="rateDrawerRef" @refresh="loadConfigList" />

    <!-- 修改记录抽屉 -->
    <change-log-drawer ref="changeLogDrawerRef" />
  </div>
</template>

<script setup>
import { checkPermi } from "@/utils/permission";
import { ref, reactive, watch, getCurrentInstance } from "vue";
import { organizationList } from "@/api/analyse/business";
import {
  teamSettlementConfigList,
  updateStatusConfig,
} from "@/api/serviceFee/teamSettlementConfig";
import Pagination from "@/components/Pagination/index.vue";
import RateDrawer from "./drawer/rateDrawer.vue";
import ChangeLogDrawer from "./drawer/changeLogDrawer.vue";

const { proxy } = getCurrentInstance();

// 机构树相关
const businessOptions = ref([]);
const businessLoading = ref(false);
const treeData = ref([]);
const filteredTreeData = ref([]);
const filterText = ref("");
const treeRef = ref(null);
const treeProps = {
  children: "children",
  label: "label",
};
const selectedOrganizations = ref([]);

// 月份区间选择
const monthRange = ref([]);

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  configType: 3, // 按月结算配置类型
  configMonths: [], // 月份区间数组
});

// 列表数据
const listLoading = ref(false);
const tableData = ref([]);
const total = ref(0);
const tableRef = ref(null);
const selectedRows = ref([]);

// 抽屉引用
const rateDrawerRef = ref(null);
const changeLogDrawerRef = ref(null);

// 加载机构列表
async function loadBusinessData() {
  businessLoading.value = true;
  try {
    const res = await organizationList();
    if (res.code === 200) {
      businessOptions.value = res.data || [];
      treeData.value = transformToTreeData(businessOptions.value);
      filteredTreeData.value = treeData.value;
    }
  } catch (error) {
    console.error("加载机构列表失败:", error);
  } finally {
    businessLoading.value = false;
  }
}

// 转换数据为树形结构
function transformToTreeData(data) {
  return data.map((item, index) => {
    return {
      id: `group-${index}`,
      label: item.cname,
      children: item.creates.map((create) => ({
        id: create.id,
        label: create.cname,
        ...create,
      })),
    };
  });
}

// 过滤节点
function filterNode(value, data) {
  if (!value) return true;
  return data.label.toLowerCase().includes(value.toLowerCase());
}

// 监听筛选文本变化
watch(filterText, (val) => {
  treeRef.value?.filter(val);

  // 筛选条件改变时，清空所有选中状态和表格数据
  if (treeRef.value) {
    treeRef.value.setCheckedKeys([]);
    selectedOrganizations.value = [];
    tableData.value = [];
    total.value = 0;
  }
});

// 树节点选中事件
function handleCheck() {
  const checkedNodes = treeRef.value.getCheckedNodes();
  // 过滤出非分组节点（即实际的机构节点）
  selectedOrganizations.value = checkedNodes.filter(
    (node) => !String(node.id).startsWith("group-"),
  );

  // 清空表格选中
  if (tableRef.value) {
    tableRef.value.clearSelection();
  }

  // 加载列表数据
  loadConfigList();
}

// 生成月份数组
function generateMonthArray(startMonth, endMonth) {
  if (!startMonth || !endMonth) return [];

  const months = [];
  let current = new Date(startMonth + "-01");
  const end = new Date(endMonth + "-01");

  while (current <= end) {
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    months.push(`${year}-${month}-01`);
    current.setMonth(current.getMonth() + 1);
  }

  return months;
}

// 查询
function handleQuery() {
  if (monthRange.value && monthRange.value.length === 2) {
    const [start, end] = monthRange.value;
    queryParams.configMonths = generateMonthArray(start, end);
  } else {
    queryParams.configMonths = [];
  }
  queryParams.pageNum = 1;
  loadConfigList();
}

// 重置
function handleReset() {
  monthRange.value = [];
  queryParams.configMonths = [];
  queryParams.pageNum = 1;
  loadConfigList();
}

// 加载配置列表
async function loadConfigList() {
  if (selectedOrganizations.value.length === 0) {
    tableData.value = [];
    total.value = 0;
    return;
  }

  listLoading.value = true;
  try {
    // 添加选中的机构ID到查询参数
    const params = {
      ...queryParams,
      teamIds: selectedOrganizations.value.map((org) => org.id).join(","),
    };
    console.log(params);
    const res = await teamSettlementConfigList(params);
    if (res.code === 200) {
      tableData.value = (res.rows || []).map((item) => ({
        ...item,
        status: item.status ?? 0, // 默认停用，避免初始化时触发 change 事件
      }));
      total.value = res.total || 0;
    }
  } catch (error) {
    console.error("加载列表数据失败:", error);
  } finally {
    listLoading.value = false;
  }
}

// 分页
function handlePagination() {
  loadConfigList();
}

// 选择变化
function handleSelectionChange(selection) {
  selectedRows.value = selection;
}

// 新增设置
function handleAdd() {
  // 新增：使用左侧树选中的 id
  rateDrawerRef.value?.open(
    [],
    null,
    "add",
    treeData.value,
    false,
    queryParams.configType,
    selectedOrganizations.value.map((org) => org.id),
  );
}

// 批量设置费率
function handleBatchSetFeeRate() {
  if (selectedRows.value.length === 0) {
    proxy.$modal.msgWarning("请先勾选需要设置的数据");
    return;
  }
  // 批量设置：使用列表数据的 teamId
  rateDrawerRef.value?.open(
    selectedRows.value,
    null,
    "batch",
    treeData.value,
    false,
    queryParams.configType,
  );
}

// 设置费率
function handleSetFeeRate(row) {
  // 编辑单条：使用列表数据的 teamId
  rateDrawerRef.value?.open(
    [row],
    row.id,
    "edit",
    treeData.value,
    false,
    queryParams.configType,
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

// 状态变更
async function handleStatusChange(row) {
  try {
    const res = await updateStatusConfig({ id: row.id, status: row.status });
    if (res.code === 200) {
      proxy.$modal.msgSuccess(
        `状态已更新为：${row.status === 1 ? "启用" : "停用"}`,
      );
    } else {
      // 接口失败，恢复原状态
      row.status = row.status === 1 ? 0 : 1;
      proxy.$modal.msgError("状态更新失败");
    }
  } catch (error) {
    // 请求失败，恢复原状态
    row.status = row.status === 1 ? 0 : 1;
    proxy.$modal.msgError("状态更新失败");
  }
}

// 格式化费率规则
function formatRateRules(rateRules) {
  if (!rateRules || rateRules.length === 0) return "";

  return rateRules
    .map((rule) => {
      return `非留案费率 ${rule.nonCaseRate}%，留案费率 ${rule.caseRate}%`;
    })
    .join("；");
}

// 初始化
loadBusinessData();
</script>

<style lang="scss" scoped>
.month-set-container {
  .tree-container {
    background: #fff;
    border-radius: 4px;
    padding: 20px;
    height: calc(100vh - 140px);
    overflow-y: auto;

    .tree-search {
      margin-bottom: 20px;
    }

    :deep(.el-tree) {
      .el-tree-node__content {
        height: 36px;
        line-height: 36px;
      }
    }
  }

  .filter-card {
    margin-bottom: 20px;
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-buttons {
      display: flex;
      gap: 10px;
    }
  }

  .rate-detail {
    white-space: pre-wrap;
    word-break: break-all;
    text-align: left;
    line-height: 1.6;
    font-size: 13px;
  }
}
</style>
