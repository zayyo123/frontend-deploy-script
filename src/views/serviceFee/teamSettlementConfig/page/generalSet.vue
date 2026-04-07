<template>
  <div class="general-set-container">
    <el-row :gutter="20">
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
        <el-card shadow="never">
          <template #header>
            <div class="header-content">
              <span v-if="selectedOrganizations.length > 0">
                已选择 {{ selectedOrganizations.length }} 个机构
              </span>
              <span v-else>请选择机构</span>
              <el-button
                v-if="
                  selectedOrganizations.length > 0 &&
                  checkPermi(['serviceFee:teamSettlementConfig:general:set'])
                "
                type="primary"
                @click="handleBatchSetFeeRate"
              >
                设置费率
              </el-button>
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
                prop="teamName"
                label="机构名称"
                min-width="180"
              />
              <el-table-column
                label="是否配置费率"
                prop="hasConfig"
                width="120"
                align="center"
              />
              <el-table-column
                prop="cooperation"
                label="合作状态"
                width="120"
                align="center"
              >
                <template #default="{ row }">
                  <dict-tag
                    :options="team_cooperation_status"
                    :value="row.cooperation"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="updateTime" label="更新时间" width="180" />
              <el-table-column prop="updateBy" label="更新人" width="120" />
              <el-table-column label="修改记录" width="100" align="center">
                <template #default="{ row }">
                  <el-button
                    v-hasPermi="['serviceFee:teamSettlementConfig:general:check']"
                    type="primary"
                    link
                    @click="handleViewHistory(row)"
                    :disabled="row.hasConfig === '否'"
                  >
                    查看
                  </el-button>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100" align="center">
                <template #default="{ row }">
                  <el-switch
                    v-hasPermi="['serviceFee:teamSettlementConfig:general:status']"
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
                    v-hasPermi="['serviceFee:teamSettlementConfig:general:set']"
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
              v-model:page="queryParams.pageNum"
              v-model:limit="queryParams.pageSize"
              :total="total"
              @pagination="handlePagination"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 设置费率抽屉 -->
    <rate-drawer ref="rateDrawerRef" @refresh="handleRefresh" />

    <!-- 修改记录抽屉 -->
    <change-log-drawer ref="changeLogDrawerRef" />
  </div>
</template>

<script setup>
import { checkPermi } from "@/utils/permission";
import { organizationList } from "@/api/analyse/business";
import {
  teamSettlementConfigList,
  updateStatusConfig,
} from "@/api/serviceFee/teamSettlementConfig";
import Pagination from "@/components/Pagination/index.vue";
import RateDrawer from "./drawer/rateDrawer.vue";
import ChangeLogDrawer from "./drawer/changeLogDrawer.vue";

const { proxy } = getCurrentInstance();
const { team_cooperation_status } = proxy.useDict("team_cooperation_status");

const businessOptions = ref([]); // 机构列表原始数据
const businessLoading = ref(false); // 机构列表加载状态
const treeData = ref([]); // 树形数据
const filteredTreeData = ref([]); // 过滤后的树形数据
const filterText = ref(""); // 过滤文本
const treeRef = ref(null); // 树组件引用
const treeProps = {
  children: "children",
  label: "label",
}; // 树组件配置
const selectedOrganizations = ref([]); // 当前选中的机构列表
const listLoading = ref(false); // 列表加载状态
let abortController = null; // 用于取消请求
let debounceTimer = null; // 防抖定时器
const tableData = ref([]); // 表格数据
const total = ref(0); // 总数
const tableRef = ref(null); // 表格引用
const rateDrawerRef = ref(null); // 费率抽屉引用
const changeLogDrawerRef = ref(null); // 修改记录抽屉引用
const selectedRows = ref([]); // 表格选中的行

// 转换数据为树形结构
function transformToTreeData(data) {
  return data.map((item, index) => {
    return {
      id: `group-${index}`, // 分组使用索引作为唯一标识
      label: item.cname,
      children: item.creates.map((create) => ({
        id: create.id,
        label: create.cname,
        ...create, // 保留原始数据
      })),
    };
  });
}

// 过滤节点
function filterNode(value, data) {
  if (!value) return true;
  return data.label.toLowerCase().includes(value.toLowerCase());
}

// 监听过滤文本变化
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

// 检查节点是否真正可见（在筛选结果中显示）
function isNodeReallyVisible(node) {
  if (!node) return false;

  // 检查节点本身的 visible 属性
  if (node.visible === false) return false;

  // 递归检查所有父节点是否可见
  let parentNode = node.parent;
  while (parentNode) {
    if (parentNode.visible === false) return false;
    parentNode = parentNode.parent;
  }

  return true;
}

// 处理选中事件（简化版）
function handleCheck() {
  const allCheckedNodes = treeRef.value.getCheckedNodes();

  // 过滤出机构节点（排除分组节点）
  let filteredNodes = allCheckedNodes.filter(
    (node) => node.id && !node.id.toString().startsWith("group-"),
  );

  // 如果有筛选条件，只保留筛选后真正可见的节点
  if (filterText.value) {
    filteredNodes = filteredNodes.filter((node) => {
      const treeNode = treeRef.value.getNode(node.id);
      const isVisible = isNodeReallyVisible(treeNode);
      return isVisible;
    });
  }

  // 更新选中列表
  selectedOrganizations.value = filteredNodes.map((node) => ({
    id: node.id,
    name: node.label,
  }));

  // 加载数据
  if (selectedOrganizations.value.length > 0) {
    loadConfigList();
  }
}

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  configType: 2, // 机构默认
});

// 加载列表（带防抖和请求取消）
function loadConfigList() {
  // 清除之前的防抖定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  // 取消之前的请求
  if (abortController) {
    abortController.abort();
  }

  // 设置新的防抖定时器（300ms）
  debounceTimer = setTimeout(() => {
    // 创建新的 AbortController
    abortController = new AbortController();

    // 获取所有选中机构的名称（最新数据）
    const teamIds = selectedOrganizations.value.map((org) => org.id);

    // 更新查询参数（确保使用最新数据）
    Object.assign(queryParams.value, {
      teamIds: String(teamIds),
    });

    listLoading.value = true;
    console.log("=== 查询参数 ===");
    console.log(queryParams.value);
    teamSettlementConfigList(queryParams.value, {
      signal: abortController.signal,
    })
      .then((res) => {
        // 处理返回的列表数据
        if (res.code === 200 && res.rows) {
          console.log(res.rows);
          tableData.value = (res.rows || []).map((item) => ({
            ...item,
            status: item.status ?? 0, // 默认停用，避免初始化时触发 change 事件
          }));
          total.value = res.total || 0;
        } else {
          tableData.value = [];
          total.value = 0;
        }
      })
      .catch((error) => {
        // 如果是主动取消的请求，不显示错误
        if (error.name !== "AbortError") {
          console.error("中断请求:", error);
          tableData.value = [];
          total.value = 0;
        }
      })
      .finally(() => {
        listLoading.value = false;
      });
  }, 300);
}

// 表格选择变化
function handleSelectionChange(selection) {
  selectedRows.value = selection;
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
    queryParams.value.configType,
  );
}

// 设置费率（单条）
function handleSetFeeRate(row) {
  // 编辑单条：使用列表数据的 teamId
  rateDrawerRef.value?.open(
    [row],
    row.id,
    "edit",
    treeData.value,
    false,
    queryParams.value.configType,
  );
}

// 查看修改记录
function handleViewHistory(row) {
  if (row.id) {
    changeLogDrawerRef.value?.open(row.id);
  }
}

// 状态改变
function handleStatusChange(row) {
  if (!row.id) {
    proxy.$modal.msgWarning("请给机构配置费率!");
    // 恢复原状态
    row.status = row.status === 1 ? 0 : 1;
    return;
  }
  updateStatusConfig({ id: row.id, status: row.status })
    .then((res) => {
      if (res.code === 200) {
        // proxy.$modal.msgSuccess("状态更新成功");
      } else {
        // 接口失败，恢复原状态
        row.status = row.status === 1 ? 0 : 1;
      }
    })
    .catch(() => {
      // 请求失败，恢复原状态
      row.status = row.status === 1 ? 0 : 1;
    });
}

// 分页变化
function handlePagination({ page, limit }) {
  queryParams.value.pageNum = page;
  queryParams.value.pageSize = limit;
  loadConfigList();
}

// 刷新列表
function handleRefresh() {
  if (selectedOrganizations.value.length > 0) {
    loadConfigList();
  }
}

// 获取机构列表
function getBusinessOptions() {
  businessLoading.value = true;
  organizationList()
    .then((res) => {
      businessOptions.value = res.data || [];
      // 转换为树形结构
      const transformedData = transformToTreeData(res.data || []);
      treeData.value = transformedData;
      filteredTreeData.value = transformedData;
    })
    .catch((error) => {
      console.error("获取机构列表失败:", error);
    })
    .finally(() => {
      businessLoading.value = false;
    });
}

// 初始化加载机构列表
getBusinessOptions();
</script>

<style lang="scss" scoped>
.general-set-container {
  .tree-container {
    height: calc(100vh - 120px);
    display: flex;
    flex-direction: column;
    background: #fff;
    border-radius: 4px;
    border: 1px solid #e4e7ed;

    .tree-search {
      padding: 12px;
      border-bottom: 1px solid #e4e7ed;
    }

    .el-tree {
      flex: 1;
      overflow-y: auto;
      padding: 8px 0;

      /* 自定义滚动条样式 */
      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
      }

      &::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;

        &:hover {
          background: #a8a8a8;
        }
      }
    }
  }

  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    padding-right: 8px;
  }

  :deep(.el-tree-node__content) {
    height: 36px;

    &:hover {
      background-color: #f5f7fa;
    }
  }

  :deep(.el-tree-node.is-current > .el-tree-node__content) {
    background-color: #ecf5ff;
    color: #409eff;
  }

  .header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  :deep(.el-table) {
    margin-bottom: 16px;
  }
}
</style>
