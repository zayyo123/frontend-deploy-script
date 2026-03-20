<template>
  <div class="app-container">
    <!-- 筛选条件区 -->
    <el-form class="form-content h-50" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef" :rules="rules" inline
      label-width="130px">
      <el-form-item label="产品名称" prop="productName">
        <el-select v-model="queryParams.productName" placeholder="请选择产品名称" clearable filterable
          multiple :reserve-keyword="false" style="width: 320px">
          <el-option v-for="item in productType" :key="item.id || item.code || item.value" 
            :label="item" 
            :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageName">
        <el-select v-model="queryParams.packageName" placeholder="请选择资产包名称" clearable filterable
          multiple :reserve-keyword="false" style="width: 320px">
          <el-option v-for="item in packageName" :key="item.id || item.code || item.value" 
            :label="item" 
            :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="机构名称" prop="teamId">
        <el-select v-model="queryParams.teamId" placeholder="请选择机构名称" clearable filterable
          multiple :reserve-keyword="false" style="width: 320px">
          <el-option v-for="item in teamOptions" :key="item.id" 
            :label="item.cname" 
            :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="申请月份">
        <el-date-picker style="width: 320px" v-model="queryParams.applyMonth" value-format="YYYY-MM"
          type="monthrange" range-separator="-" start-placeholder="起始月份" end-placeholder="结束月份" />
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <!-- 操作按钮区 -->
    <el-row class="mb10 mt10 checkbox-hint-row">
      <div class="checkbox-hint-container">
        <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" class="checkbox-group">
          <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
            :indeterminate="item.indeterminate" :disabled="monthlyList.length === 0" />
        </el-checkbox-group>

         <IconTooltip 
           icon-class="question"
           :content="['本页选中：数据范围是当前结果页选中的数据', '搜索结果全选：数据范围是当前列表的所有数据或者是当前搜索结果的全部数据合集']"
           placement="bottom-start"
           class="hint-tooltip"
         /> 
      </div>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-row class="mb10">
      <el-button v-if="activeTab === '0'" v-hasPermi="['monthly:case:viewed']" plain :disabled="single" type="success" @click="batchQuery">已查阅</el-button>
      <el-button v-if="activeTab === '0'" v-hasPermi="['monthly:case:reject']" plain :disabled="single" type="danger" @click="batchReject">不通过</el-button>
      <el-button v-hasPermi="['monthly:case:setdate']" plain type="warning" @click="setOpenDate">设置开放日期</el-button>
      
      <div class="top-right-btn">
        <el-button v-hasPermi="['monthly:case:download']" plain type="info" @click="batchDownload">批量下载名单</el-button>
        <el-button v-hasPermi="['monthly:case:export']" plain type="primary" @click="handleExport">导出</el-button>
      </div>
    </el-row>

    <!-- 状态Tab -->
    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane v-for="item in statusTabs" :key="item.code" :label="item.label" :name="item.code">
      </el-tab-pane>
    </el-tabs>

    <!-- 数据表格 -->
    <el-table v-loading="loading" ref="multipleTableRef" :data="monthlyList" @sort-change="sortChange"
      @selection-change="handleSelectionChange" 
      row-key="id" 
      :tree-props="{ children: 'monthlyCaseAllocations', hasChildren: 'hasChildren' }"
      :row-class-name="getRowClassName"
      :default-sort="{ prop: 'applyTime', order: 'descending' }"
      default-expand-all>
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" v-if="columns[0].visible" />
      <el-table-column label="分案月份" align="center" prop="allocationMonth" width="120" key="allocationMonth" v-if="columns[1].visible">
        <template #default="{ row }">
          <!-- 只有父数据可以点击 -->
          <span v-if="row.monthlyCaseAllocations && row.monthlyCaseAllocations.length > 0" 
                class="clickable-text-no-underline" 
                @click="toDetail(row)">
            {{ row.allocationMonth }}
          </span>
          <span v-else>
            {{ row.allocationMonth || '-' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="机构名称" align="center" prop="orgName" min-width="150" show-overflow-tooltip key="orgName" v-if="columns[2].visible" />
      <!-- <el-table-column label="产品" align="center" prop="productName" min-width="140" show-overflow-tooltip key="productName" v-if="columns[12].visible" /> -->
       <el-table-column label="转让方" align="center" prop="ownerName" min-width="140" show-overflow-tooltip key="ownerName" v-if="columns[12].visible"></el-table-column>
      <el-table-column label="资产包" align="center" prop="packageName" min-width="140" show-overflow-tooltip key="packageName" v-if="columns[3].visible" />
      <el-table-column label="所需案件量" align="center" prop="requiredCaseCount" width="120" key="requiredCaseCount" v-if="columns[4].visible" />
      <el-table-column label="地区" align="center" prop="region" width="100" key="region" v-if="columns[5].visible">
        <template #default="{ row }">
          <span v-if="!row.region">-</span>
          <el-tooltip 
            v-else-if="getRegionArray(row.region).length > 4" 
            effect="dark" 
            :content="row.region" 
            placement="top">
            <span>{{ getRegionDisplay(row.region) }}</span>
          </el-tooltip>
          <span v-else>{{ row.region }}</span>
        </template>
      </el-table-column>
      <el-table-column label="委托金额（件均）" align="center" prop="entrustAmountAvg" width="150" key="entrustAmountAvg" v-if="columns[6].visible">
        <template #default="{ row }">
          {{ row.entrustAmountAvg || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="剩余本金（件均）" align="center" prop="remainingPrincipalAvg" width="150" key="remainingPrincipalAvg" v-if="columns[7].visible">
        <template #default="{ row }">
          {{ row.remainingPrincipalAvg || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" min-width="120" show-overflow-tooltip key="remark" v-if="columns[8].visible" />
      <el-table-column label="状态" align="center" prop="status" width="100" key="status" v-if="columns[9].visible">
        <template #default="{ row }">
          <el-tooltip 
            v-if="row.status == 2 && row.notPassReason" 
            effect="dark" 
            :content="row.notPassReason" 
            placement="top">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </el-tooltip>
          <el-tag v-else :type="getStatusType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="申请时间" align="center" prop="applyTime" width="160" key="applyTime" sortable="custom" v-if="columns[10].visible">
        <template #default="{ row }">
          {{ parseTime(row.applyTime, '{y}-{m}-{d} {h}:{i}:{s}') || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" fixed="right" key="actions" v-if="columns[11].visible">
        <template #default="{ row }">
          <!-- 只有父数据才显示操作按钮 -->
          <div class="action-buttons" v-if="row.monthlyCaseAllocations && row.monthlyCaseAllocations.length > 0">
            <el-button v-hasPermi="['monthly:case:download:list']" 
              type="primary" link size="small" @click="downloadList(row)">
              下载催员名单
            </el-button>
            <el-button v-if="row.status == 0" v-hasPermi="['monthly:case:viewed']" 
              type="primary" link size="small" @click="markViewed(row)">
              已查阅
            </el-button>
            <el-button v-if="row.status == 0" v-hasPermi="['monthly:case:reject']" 
              type="primary" link size="small" @click="rejectItem(row)">
              不通过
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 设置开放日期弹窗 -->
    <SetOpenDateDialog 
      ref="setOpenDateRef" 
      :selectedIds="selectedIds" 
      :checkedType="checkedType" 
      :queryParams="queryParams"
      @success="getList"
      @close="handleDialogClose" />


    <!-- 不通过弹框 -->
    <RejectDialog 
      ref="rejectDialogRef"
      :rowData="currentRow"
      :operationType="rejectOperationType"
      :selectedIds="selectedIds"
      :selectedArr="selectedArr"
      :checkedType="checkedType"
      :queryParams="queryParams"
      @success="handleRejectSuccess"
      @cancel="handleCancelReject"
      @close="handleRejectDialogClose" />
  </div>
</template>

<script setup name="MonthlyCase">
import { downloadFile } from "@/utils/common";
import { parseTime } from "@/utils/ruoyi";
import { downloadforjson } from "@/utils/request";
import { getMonthlyList,  getAllProduct, updateReviewed, getOrganizationName, downloadCollectors,getPackageName } from "@/api/assets/casemanage/monthly.js";
import SetOpenDateDialog from "./dialog/setOpenDate.vue";
import RejectDialog from "./dialog/rejectDialog.vue";

const router = useRouter();
const { proxy } = getCurrentInstance();
const loading = ref(false);
const total = ref(0);
const showSearch = ref(false);

// 表单验证规则
const rules = {};

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    productName: [], // 产品名称数组，支持多选
    teamId: [], // 机构ID数组，支持多选
    allQuery: false, // 是否搜索结果全选
    sortOrder: 2, // 默认降序排列
    orderBy: 'applyTime', // 默认按申请时间排序
  },
});

const { queryParams } = toRefs(data);

// 基础数据
const productType = ref([]);
const teamOptions = ref([]);
const packageName = ref([]);
const monthlyList = ref([]);
const multipleTableRef = ref();
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const selectedIds = ref([]); //列表选中id集合
const single = ref(true); //是否可操作
const selectedArr = ref([]); //列表选中集合
const isUpdatingSelection = ref(false); // 标志位：是否正在程序性更新选择状态

// 表格列控制
const columns = ref([
  { key: 0, label: `复选框`, visible: true },
  { key: 1, label: `分案月份`, visible: true },
  { key: 2, label: `机构名称`, visible: true },
  { key: 3, label: `资产包`, visible: true },
  { key: 4, label: `所需案件量`, visible: true },
  { key: 5, label: `地区`, visible: true },
  { key: 6, label: `委托金额（件均）`, visible: true },
  { key: 7, label: `剩余本金（件均）`, visible: true },
  { key: 8, label: `备注`, visible: true },
  { key: 9, label: `状态`, visible: true },
  { key: 10, label: `申请时间`, visible: true },
  { key: 11, label: `操作`, visible: true },
  { key: 12, label: `产品`, visible: true },
]);

// 状态Tab
const activeTab = ref("0");
const statusTabs = ref([
  { code: "0", label: "待查阅" },
  { code: "1", label: "已查阅" },
  { code: "2", label: "不通过" },
  { code: "all", label: "全部" },
]);

// 组件引用
const setOpenDateRef = ref();
const rejectDialogRef = ref();

// 当前操作的行数据
const currentRow = ref(null);

// 不通过操作类型标识
const rejectOperationType = ref(""); // "single" 或 "batch"

// 工具函数：将applyMonth数组拆分成applicationMonth1和applicationMonth2，将teamId和productName数组转换为逗号拼接字符串
function transformApplyMonth(params) {
  const result = { ...params };
  
  // 处理申请月份范围
  if (params.applyMonth && Array.isArray(params.applyMonth) && params.applyMonth.length === 2) {
    result.applicationMonth1 = params.applyMonth[0];
    result.applicationMonth2 = params.applyMonth[1];
    delete result.applyMonth;
  } else {
    // 如果没有选择月份范围，删除相关字段
    delete result.applyMonth;
    delete result.applicationMonth1;
    delete result.applicationMonth2;
  }
  
  // 处理机构ID数组
  if (params.teamId && Array.isArray(params.teamId) && params.teamId.length > 0) {
    result.teamId = params.teamId.join(',');
  } else {
    // 如果没有选择机构，删除该字段
    delete result.teamId;
  }
  
  // 处理产品名称数组
  if (params.productName && Array.isArray(params.productName) && params.productName.length > 0) {
    result.productName = params.productName.join(',');
  } else {
    // 如果没有选择产品，删除该字段
    delete result.productName;
  }
  
  // 处理资产包名称数组
  if (params.packageName && Array.isArray(params.packageName) && params.packageName.length > 0) {
    result.packageName = params.packageName.join(',');
  } else {
    // 如果没有选择资产包，删除该字段
    delete result.packageName;
  }
  // 删除其他可能的空值字段
  Object.keys(result).forEach(key => {
    const value = result[key];
    if (value === null || value === undefined || value === '' || 
        (Array.isArray(value) && value.length === 0)) {
      delete result[key];
    }
  });
  
  return result;
}

// 工具函数：过滤出父数据的ID（确保只传递父数据ID，不传递子数据ID）
function getParentIds(ids) {
  if (!ids || ids.length === 0) return [];
  
  // 从选中的数据中过滤出父数据
  const parentRows = selectedArr.value.filter(row => 
    row.monthlyCaseAllocations && row.monthlyCaseAllocations.length > 0
  );
  
  return parentRows.map(row => row.id);
}

//获取列表数据
function getList() {

  queryParams.value.status = activeTab.value == "all" ? undefined : activeTab.value;
  
  loading.value = true;
  monthlyList.value = [];
  let form = transformApplyMonth(queryParams.value);
  
  getMonthlyList(form).then((res) => {
    // 简化处理，直接使用原始数据，只添加 hasChildren 标识
    const processedData = (res.rows || []).map(item => {
      return {
        ...item,
        // 为子节点添加父级标识，用于选择控制
        monthlyCaseAllocations: item.monthlyCaseAllocations?.map(child => {
          // 创建一个干净的子对象，移除所有可能导致展开按钮的字段
          const cleanChild = { ...child };
          // 删除可能存在的子数据相关字段
          delete cleanChild.monthlyCaseAllocations;
          delete cleanChild.children;
          delete cleanChild.hasChildren;
          
          return {
            ...cleanChild,
            parentId: item.id, // 标记父级ID
            hasChildren: false, // 明确标记子数据没有子节点
            monthlyCaseAllocations: undefined, // 确保子数据没有子数据数组
          };
        }) || [],
        // 标识是否有子节点
        hasChildren: item.monthlyCaseAllocations && item.monthlyCaseAllocations.length > 0
      };
    });
    
    monthlyList.value = processedData;
    total.value = res.total || 0;
    
    // 如果数据为空，清除复选框状态
    if (processedData.length === 0) {
      checkedType.value = [];
      queryParams.value.allQuery = false;
      selectedIds.value = [];
      selectedArr.value = [];
      single.value = true;
    }
  }).finally(() => loading.value = false);
}

//获取产品类型
function getProductType() {
  getAllProduct().then((res) => {
    productType.value = res.data || [];
  });
}

//获取资产包名称
function getPackageNameApi() {
  getPackageName().then((res) => {
    packageName.value = res.data || [];
  });
}

//获取机构名称
  function getTeamOptions() {
    getOrganizationName().then((res) => {
      teamOptions.value = res.data || [];
    });
  }

//搜索
function handleQuery() {
  selectedIds.value = [];
  selectedArr.value = [];
  checkedType.value = []; // 清除复选框选中状态
  queryParams.value.pageNum = 1;
  queryParams.value.allQuery = false; // 清除搜索结果全选状态
  single.value = true; // 重置操作按钮状态
  getList();
}

//重置
function resetQuery() {
  if (proxy.$refs["queryRef"]) {
    proxy.$refs["queryRef"].resetFields();
  }
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    productName: [],
    teamId: [],
    packageName: [],
    allQuery: false, // 重置时应该清除搜索结果全选状态
    sortOrder: 2, // 默认降序排列
    orderBy: 'applyTime', // 默认按申请时间排序
  };
  selectedIds.value = [];
  selectedArr.value = [];
  checkedType.value = []; // 重置时清除复选框选中状态
  single.value = true; // 重置操作按钮状态
  getList();
}

//tab选择
function tabChange() {
  selectedArr.value = [];
  selectedIds.value = [];
  checkedType.value = [];
  monthlyList.value = [];
  total.value = 0;
  queryParams.value.allQuery = false;
  single.value = true;
  nextTick(() => {
    getList();
  });
}

// 排序
function sortChange({ prop, order }) {
  queryParams.value.sortOrder = order == "ascending" ? 1 : 2;
  queryParams.value.orderBy = prop;
  getList();
}

//全选类型
function checkedTypeChange(val) {
  // 保持单选：如果选择了多个，保留最后选择的
  if (checkedType.value.length > 1) {
    const lastSelected = checkedType.value[checkedType.value.length - 1];
    checkedType.value = [lastSelected];
  }
  
  if (checkedType.value.length === 0) {
    //全不选
    isUpdatingSelection.value = true;
    multipleTableRef.value.clearSelection();
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = false;
    isUpdatingSelection.value = false;
  } else {
    // 根据选择类型执行相应操作
    const selectedType = checkedType.value[0];
    
    if (selectedType === "搜索结果全选") {
      // 搜索结果全选：设置allQuery标志，但保持视觉反馈
      queryParams.value.allQuery = true;
      checkStatus.value[0].indeterminate = false;
      // 不清除选择，而是全选当前页以提供视觉反馈
      if (monthlyList.value.length > 0) {
        isUpdatingSelection.value = true;
        monthlyList.value.forEach((item) => {
          // 选择所有父节点以提供视觉反馈
          if (!item.parentId && item.monthlyCaseAllocations && item.monthlyCaseAllocations.length > 0) {
            multipleTableRef.value.toggleRowSelection(item, true);
          }
        });
        isUpdatingSelection.value = false;
      }
    } else if (selectedType === "本页选中") {
      // 本页选中：选中当前页面所有可选择的行
      queryParams.value.allQuery = false;
      if (monthlyList.value.length > 0) {
        isUpdatingSelection.value = true;
        monthlyList.value.forEach((item) => {
          // 只选择可选择的行（父节点）
          if (!item.parentId && (item.monthlyCaseAllocations && item.monthlyCaseAllocations.length > 0)) {
            multipleTableRef.value.toggleRowSelection(item, true);
          }
        });
        isUpdatingSelection.value = false;
      }
    }
  }
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  selectedIds.value = selection.map(item => item.id);
  
  // 在搜索结果全选模式下，即使有选中项也要考虑整体状态
  if (checkedType.value[0] === "搜索结果全选") {
    // 搜索结果全选模式：只要选中了复选框，就认为有数据可操作
    single.value = false;
  } else {
    // 普通模式：根据实际选中的数量判断
    single.value = !(selectedIds.value?.length > 0);
  }
  
  // 在非"搜索结果全选"模式下自动更新复选框状态
  if (checkedType.value[0] != "搜索结果全选") {
    // 计算当前页可选择的行数（只有父节点可以选择）
    const selectableRows = monthlyList.value.filter(item => 
      !item.parentId && (item.monthlyCaseAllocations && item.monthlyCaseAllocations.length > 0)
    );
    const selectableCount = selectableRows.length;
    
    if (selectedArr.value.length === selectableCount && selectableCount > 0) {
      // 如果选中了所有可选择的行，设置为"本页选中"
      if (!isUpdatingSelection.value) {
        checkedType.value = ["本页选中"];
      }
    } else if (selectedArr.value.length === 0) {
      // 如果没有选中任何行，清空复选框
      if (!isUpdatingSelection.value) {
        checkedType.value = [];
      }
    } else {
      // 部分选中的情况，清空复选框状态（但只在非程序性更新时）
      if (!isUpdatingSelection.value) {
        checkedType.value = [];
      }
    }
  }
}

//表格行能否选择 - 只有父节点可以选择
function checkSelectable(row, index) {
  // 子级数据（有parentId的）不可选择
  if (row.parentId) {
    return false;
  }
  // 只有父节点（有子节点）可以选择
  return row.monthlyCaseAllocations && row.monthlyCaseAllocations.length > 0;
}

// 获取表格行的CSS类名
function getRowClassName({ row, rowIndex }) {
  // 为子级数据添加特殊类名
  if (row.parentId) {
    return 'child-row';
  }
  return '';
}

// 批量已查阅
function batchQuery() {
  
  // 设置确认弹框内容
  let confirmMessage = "";
  if (checkedType.value[0] === "搜索结果全选") {
    confirmMessage = "确认将搜索结果的所有数据标记为已查阅吗？";
  } else {
    confirmMessage = `确认将选中的数据标记为已查阅吗？`;
  }
  
  proxy.$modal.confirm(confirmMessage).then(() => {
    let params = {
      approvalFlag: 1 // 1表示已查阅
    };
    
    if (checkedType.value[0] === "搜索结果全选") {
      // 搜索结果全选
      params.allQuery = true;
      // 将搜索条件直接合并到params中，与allQuery同级
      Object.assign(params, transformApplyMonth(queryParams.value));
    } else {
      // 本页选中 - 只传递父数据ID
      params.allQuery = false;
      params.ids = getParentIds(selectedIds.value);
    }
    
    updateReviewed(params).then(() => {
      proxy.$modal.msgSuccess("操作成功");
      getList();
    }).catch((error) => {
      // 优先显示接口返回的错误信息
      const errorMsg = error?.msg || error?.message || "操作失败，请重试";
      proxy.$modal.msgWarning(errorMsg);
      console.error('批量已查阅失败:', error);
    });
  });
}

// 批量不通过
function batchReject() {
  if (selectedIds.value.length === 0) {
    proxy.$modal.msgWarning("请选择要操作的数据");
    return;
  }
  
  // 设置为批量操作
  rejectOperationType.value = "batch";
  currentRow.value = null; // 批量操作时不需要单行数据
  rejectDialogRef.value.openDialog();
}

// 设置开放日期
function setOpenDate() {
  setOpenDateRef.value.openDialog();
}

// 弹框关闭处理
function handleDialogClose() {
  // 可以在这里处理弹框关闭后的逻辑
}

// 跳转到详情页
function toDetail(row) {
  // 只有父数据才能跳转到详情页
  if (!row.monthlyCaseAllocations || row.monthlyCaseAllocations.length === 0) {
    return;
  }
  
  router.push({
    path: `/assets/monthly-case/detail/${row.id}`,
    query: {
      month: row.allocationMonth,
    }
  });
}

// 批量下载名单
function batchDownload() {
  // 检查是否有选中数据
  if (selectedIds.value.length === 0) {
    proxy.$modal.msgWarning("请选择要下载的数据");
    return;
  }
  
  let params = {};
  
  if (checkedType.value[0] === "搜索结果全选") {
    // 搜索结果全选
    params.allQuery = true;
    Object.assign(params, transformApplyMonth(queryParams.value));
  } else {
    // 本页选中 - 只传递父数据ID
    params.allQuery = false;
    params.ids = getParentIds(selectedIds.value);
  }
  
  // 使用项目封装的下载方法
  const now = new Date();
  const dateStr = now.getFullYear() + 
    String(now.getMonth() + 1).padStart(2, '0') + 
    String(now.getDate()).padStart(2, '0');
  const randomNum = Math.floor(Math.random() * 900000) + 100000; // 生成6位随机数
  const filename = `${dateStr} 催员名单${randomNum}.zip`;
  downloadforjson('/caseManage/monthlyCaseAllocation/collectors', params, filename);
}

// 导出
function handleExport() {
  // 检查是否有选中数据
  if (selectedIds.value.length === 0) {
    proxy.$modal.msgWarning("请选择要导出的数据");
    return;
  }
  let params = {};
  
  if (checkedType.value[0] === "搜索结果全选") {
    // 搜索结果全选
    params.allQuery = true;
    // 将搜索条件直接合并到params中，与allQuery同级
    Object.assign(params, transformApplyMonth(queryParams.value));
  } else {
    // 本页选中 - 只传递父数据ID
    params.allQuery = false;
    params.ids = getParentIds(selectedIds.value);
  }
  
  // 使用项目封装的下载方法
  const filename = `月度分案数据_${new Date().getTime()}.xlsx`;
  downloadforjson('/caseManage/monthlyCaseAllocation/export', params, filename);
}


// 下载催员名单
function downloadList(row) {
  // 检查是否有文件列表
  if (!row.monthlyAllocationFile || row.monthlyAllocationFile.length === 0) {
    proxy.$modal.msgWarning("暂无可下载的催员名单文件");
    return;
  }
  
  // 生成统一的文件名（不含扩展名）
  const now = new Date();
  const dateStr = now.getFullYear() + 
    String(now.getMonth() + 1).padStart(2, '0') + 
    String(now.getDate()).padStart(2, '0');
  const randomNum = Math.floor(Math.random() * 900000) + 100000; // 生成6位随机数
  const baseFilename = `${dateStr} 催员名单${randomNum}`;
  
  // 根据文件数量决定下载方式
  if (row.monthlyAllocationFile.length === 1) {
    downloadCollectors({ id: row.id }).then((res) => {
      //数据流下载
      const blob = new Blob([res], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseFilename}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    });
    // 单个文件：直接使用原来的下载方式
    // const file = row.monthlyAllocationFile[0];
    // const fileName = `${baseFilename}.xlsx`;
    // downloadFile(file.fileUrl, fileName);
  } else {
    // 多个文件：使用批量接口
    let params = {
      allQuery: false,
      ids: [row.id] // 将当前行的id放到ids数组中
    };
    
    const filename = `${baseFilename}.zip`;
    downloadforjson('/caseManage/monthlyCaseAllocation/collectors', params, filename);
  }
}

// 已查阅
function markViewed(row) {
  proxy.$modal.confirm('确认要进行已查阅？').then(() => {
    const params = {
      ids: [row.id], // id以数组格式传递
      approvalFlag: 1 // 1表示已查阅
    };
    
    updateReviewed(params).then(() => {
      proxy.$modal.msgSuccess("操作成功");
      getList();
    }).catch((error) => {
      // 优先显示接口返回的错误信息
      const errorMsg = error?.msg || error?.message || "操作失败，请重试";
      proxy.$modal.msgWarning(errorMsg);
      console.error('已查阅失败:', error);
    });
  });
}


// 不通过
function rejectItem(row) {
  currentRow.value = row;
  rejectOperationType.value = "single";
  rejectDialogRef.value.openDialog();
}

// 不通过成功处理
function handleRejectSuccess() {
      getList();
      currentRow.value = null;
      rejectOperationType.value = "";
}

// 取消不通过
function handleCancelReject() {
  currentRow.value = null;
  rejectOperationType.value = "";
}

// 不通过弹框关闭处理
function handleRejectDialogClose() {
  currentRow.value = null;
  rejectOperationType.value = "";
}

// 状态映射函数
function getStatusText(status) {
  const statusMap = {
    0: '待查阅',
    1: '已查阅',
    2: '不通过',
  };
  return statusMap[status] || '-';
}

// 状态标签类型映射
function getStatusType(status) {
  const typeMap = {
    0: 'warning',  // 待查阅 - 橙色
    1: 'success',  // 已查阅 - 绿色
    2: 'danger',   // 不通过 - 红色
  };
  return typeMap[status] || 'info';
}

// 获取地区数组
function getRegionArray(regionStr) {
  if (!regionStr) return [];
  return regionStr.split(',').filter(item => item.trim());
}

// 获取地区显示文本（超过4个时显示前4个+省略号）
function getRegionDisplay(regionStr) {
  const regions = getRegionArray(regionStr);
  if (regions.length <= 4) {
    return regionStr;
  }
  return regions.slice(0, 4).join(',') + '...';
}

// 初始化
onMounted(() => {
  getList();
  getProductType(); // 初始化时获取产品下拉选项
  getTeamOptions(); // 初始化时获取机构下拉选项
  getPackageNameApi(); // 初始化时获取资产包下拉选项
});
</script>

<style lang="scss" scoped>
.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}

/* 复选框和提示图标对齐 */
.checkbox-hint-row {
  height: 32px;
}

.checkbox-hint-container {
  display: flex;
  align-items: center;
  height: 100%;
  width: 100%;
}

.checkbox-group {
  display: flex;
  align-items: center;
}

.hint-tooltip {
  margin-left: 12px;
}

:deep(.checkbox-group .el-checkbox) {
  margin-right: 20px;
  display: flex;
  align-items: center;
  height: 32px;
}

:deep(.checkbox-group .el-checkbox__label) {
  line-height: 32px;
}

:deep(.hint-tooltip .el-tooltip__trigger) {
  display: flex;
  align-items: center;
  height: 32px;
}

.hint-item {
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.info-tip {
  border: unset;
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

/* 隐藏子级数据行的勾选框 */
:deep(.el-table__row.child-row .el-table__cell:first-child .el-checkbox) {
  display: none !important;
}

/* 隐藏子级数据行的整个选择列 */
:deep(.el-table__row.child-row .el-table__cell:first-child) {
  border: none;
}

/* 确保禁用状态的勾选框也被隐藏 */
:deep(.el-table__row .el-table__cell:first-child .el-checkbox.is-disabled) {
  visibility: hidden;
}

/* 隐藏子级数据行的展开/收起按钮 - 使用更高权重的选择器 */
.el-table :deep(.el-table__row.child-row .el-table__expand-icon) {
  display: none;
}

.el-table :deep(.el-table__row.child-row .el-table__cell .el-table__expand-icon) {
  display: none;
}

.el-table :deep(.el-table__row.child-row .el-table__indent) {
  display: none;
}

.el-table :deep(.el-table__row.child-row .el-icon) {
  display: none;
}

.el-table :deep(.el-table__row.child-row [class*="expand"]) {
  display: none;
}

/* 如果上面的样式权重不够，使用更具体的选择器 */
.app-container .el-table :deep(.el-table__row.child-row .el-table__expand-icon),
.app-container .el-table :deep(.el-table__row.child-row .el-table__cell .el-table__expand-icon),
.app-container .el-table :deep(.el-table__row.child-row .el-table__indent),
.app-container .el-table :deep(.el-table__row.child-row .el-icon),
.app-container .el-table :deep(.el-table__row.child-row [class*="expand"]) {
  display: none;
}

.top-right-btn {
  margin-left: auto;
}

/* 操作按钮样式 */
.action-buttons {
  display: flex;
  flex-direction: row;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  padding: 2px 0;
  height: auto;
  font-size: 12px;
  margin: 0;
}

.action-buttons .el-button + .el-button {
  margin-left: 0;
}

/* 可点击文本样式（无下划线） */
.clickable-text-no-underline {
  color: #409eff;
  cursor: pointer;
  text-decoration: none;
}

.clickable-text-no-underline:hover {
  color: #66b1ff;
}

</style>
