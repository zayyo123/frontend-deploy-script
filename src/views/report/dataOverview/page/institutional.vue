<template>
  <div class="asset-dimension">
    <div class="dimension-title">
      <div class="dot"></div>
      <span class="title-icon">机构维度</span>
    </div>
    <div class="explain ml20">注：数据实时进行更新</div>
    <el-form :model="queryParams" class="form-content" ref="queryRef" :inline="true" label-width="90px">
      <el-form-item label="机构名称" prop="teamIdStr">
        <el-select v-model="queryParams.teamIdStr" multiple collapse-tags collapse-tags-tooltip placeholder="请选择机构名称"
          clearable filterable :reserve-keyword="false" style="width: 320px">
          <el-option-group v-for="group in teamOptions1" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.id" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select v-model="packageNameList" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
          multiple collapse-tags collapse-tags-tooltip @change="changePackageName" style="width: 240px">
          <el-option v-for="item in backList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="机构类别">
        <el-row style="width: 240px">
          <el-col :span="11">
            <el-select style="width: 260px" v-model="queryParams.teamLevelType" placeholder="请选择"
              @focus="getTeamOptions" @change="changeCategory" clearable>
              <el-option v-for="(item, index) in teamOptions" :key="index" :label="item.teamType"
                :value="item.teamType" />
            </el-select>
          </el-col>
          <el-col :span="2"></el-col>
          <el-col :span="11">
            <el-select v-model="queryParams.teamType" style="width: 260px" placeholder="请选择" clearable>
              <el-option v-for="(item, index) in lawyerOptions" :key="index" :label="item" :value="item"></el-option>
            </el-select>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item class="mar0" label="日期" prop="createdTime">
        <el-date-picker v-model="queryParams.generationTime" value-format="YYYY-MM-DD" type="month" :clearable="false"
          :editable="false" placeholder="选择年份" style="width: 240px" />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)"> 重置 </el-button>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">
          搜索
        </el-button>
      </el-form-item>
    </el-form>
    <div class="mb20" style="margin-left: 10px;">
      <el-button type="primary" :disabled="single" @click="handleExport" :loading="exportLoading">导出</el-button>
      <el-button type="primary" :disabled="single" @click="openUpdateDialog">更新剩余本金</el-button>
    </div>

    <!-- 更新剩余本金弹框 -->
    <el-dialog v-model="updateDialogVisible" width="500px" :close-on-click-modal="false">
      <template #title>
        <div style="display: flex; gap: 10px; align-items: center;">
          <span style="font-size: 16px;  color: black;">更新剩余本金</span>
          <el-link type="primary" @click="openHistoryDrawer">查看更新历史</el-link>
        </div>
      </template>
      <el-form :model="updateForm" label-width="100px">
        <el-form-item label="更新时间:" required>
          <el-date-picker v-model="updateForm.updatePrincipalTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="更新原因:">
          <el-input v-model="updateForm.updateReason" type="textarea" placeholder="请输入更新原因" :rows="3" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="updateDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleUpdate" :loading="updateLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 更新历史抽屉 -->
    <UpdateHistoryDrawer ref="historyDrawerRef" />

    <el-row class="mb8" style="margin-left: 10px;">
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :disabled="dataList.length === 0">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
          :indeterminate="item.indeterminate" />
      </el-checkbox-group>
    </el-row>

    <el-table v-loading="loading" :key="tableKey" ref="multipleTableRef" :data="dataList" row-key="id"
      @sort-change="handleSortChange" @selection-change="handleSelectionChange" lazy :load="load"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="机构类别" align="center" key="teamType" prop="teamType" width="180px">
        <template #default="{ row }">
          <span v-if="row.teamLevelType && row.teamType">
            {{ row.teamLevelType }} - {{ row.teamType }}
          </span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column label="机构名称" align="center" :width="180" key="teamName" prop="teamName">
        <template #default="{ row }">
          {{ row.teamName ? row.teamName : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="资产包" align="center" :width="120" key="assetPackageNum" prop="assetPackageNum" />
      <el-table-column label="日期" align="center" :width="100" key="generationTimeString" prop="generationTimeString">
        <template #default="{ row }">
          {{ row.generationTimeString ? row.generationTimeString : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="委案债权总金额" align="center" key="commissionAmount" prop="commissionAmount">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.commissionAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="委案本金" align="center" key="commissionPrincipal" prop="commissionPrincipal">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.commissionPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="委案户数" prop="commissionHouseholds" key="commissionHouseholds" align="center">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.commissionHouseholds || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当月回款额" prop="repaymentAmount" key="repaymentAmount" align="center">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.repaymentAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当月本金回收率" prop="principalRecoveryRate" key="principalRecoveryRate" align="center">
        <template #default="{ row }">
          {{ proxy.numFilter(row.principalRecoveryRate || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当月账款回收率" prop="accountRecoveryRate" key="accountRecoveryRate" align="center">
        <template #default="{ row }">
          {{ proxy.numFilter(row.accountRecoveryRate || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="本月催记量" prop="reminderQuantity" key="reminderQuantity" align="center">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.reminderQuantity || 0) == '0.00' ? '--' :
            proxy.formatAmountWithComma(row.reminderQuantity || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="剩余本金" prop="syYhPrincipal" key="syYhPrincipal" align="center">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.syYhPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="本月回款金额" prop="monthRepaymentAmount" key="monthRepaymentAmount" align="center">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.monthRepaymentAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="本月回款目标" prop="targetMoney" key="targetMoney" align="center">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.targetMoney || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="本月目标达成率" prop="targetAchievementRate" key="targetAchievementRate" align="center">
        <template #default="{ row }">
          {{ proxy.numFilter(row.targetAchievementRate || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="本月回收率" prop="newPrincipalRecoveryRate" key="newPrincipalRecoveryRate" align="center">
        <template #default="{ row }">
          {{ proxy.numFilter(row.newPrincipalRecoveryRate || 0) }}
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" :autoScroll="false" @pagination="getList" />
  </div>
</template>

<script setup>
import { selectDictData } from "@/api/team/team";
import { selectCensusCreate, exportInstitutionalData, selectCensusCreateSecond, updatePrincipal } from "@/api/report/dataOverview.js";
import UpdateHistoryDrawer from "../components/UpdateHistoryDrawer.vue";
import { getPackageNameList } from "@/api/assets/zccasemanage";
import { getTeamTree } from "@/api/team/team";

const teamOptions = ref([]);
const teamOptions1 = ref([]);
const lawyerOptions = ref([]);
const batchNumList = ref([]);
const packageNameList = ref([]);
const { proxy } = getCurrentInstance();
//获取机构名称
function getTeamOptions1() {
  getTeamTree().then((res) => {
    teamOptions1.value = res.data;
  });
}
getTeamOptions1();
const backList = ref([]);
//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString()
}
//获取资产包
function getPackList() {
  getPackageNameList().then(res => {
    for (const key in res.data) {
      if (Object.prototype.hasOwnProperty.call(res.data, key)) {
        backList.value.push({
          id: key,
          name: res.data[key]
        });
      }
    }
    console.log(backList.value);

  })
}
getPackList();

const load = (
  row,
  treeNode,
  resolve
) => {
  selectCensusCreateSecond({ teamId: row.teamId, createTime: row.generationTime }).then(res => {
    res.rows?.forEach(item => {
      // Element 树形懒加载依赖 row-key 的稳定唯一性；子节点若缺失/重复 id，分页切换易错位
      const childUniq =
        item.assetManageId ??
        item.packageId ??
        item.id ??
        item.packageName ??
        item.assetPackageNum;
      item.id = `${row.teamId || "team"}_${row.generationTime || "time"}_${childUniq || "child"}`;
      item.__isChild = true;
      item.hasChildren = item.assetPackageNum > 0 ? true : false
      item.assetPackageNum = item.packageName
    })
    resolve(res.rows || []);
  })
}


// 更新剩余本金相关
const updateDialogVisible = ref(false);
const updateForm = ref({
  updatePrincipalTime: "",
  updateReason: "",
});
const updateLoading = ref(false);
const historyDrawerRef = ref(null);
//表格参数
const total = ref(0);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  generationTime: getNowDate(),
  teamIdStr: [],
  teamType: undefined,
  teamLevelType: undefined,
  allQuery: false,
  ids: undefined,
});
//表单参数
const dataList = ref([]);
const selectedArr = ref([]); //列表选中集合
const single = ref(true); //操作栏是否可操作
const ids = ref([]);
const multipleTableRef = ref(null);
// 用于强制重建表格，清空懒加载子节点缓存（lazy tree node map）
const tableKey = ref(0);

const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", indeterminate: false },
  { label: "搜索结果全选", indeterminate: false },
]);

//查询参数
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  if (req.teamIdStr && req.teamIdStr.length > 0) {
    req.teamIdStr = req.teamIdStr.map(item => item.split(":")[1]).join(",");
  } else {
    delete req.teamIdStr;
  }
  req.assetManageIdStr = req.packageNameList
  delete req.packageNameList;
  delete req.ids;
  selectCensusCreate(req)
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      res.rows?.forEach(item => {
        item.hasChildren = item.assetPackageNum > 0 ? true : false
      })
      dataList.value = res.rows;
      // 搜索/分页切换后：重建表格实例，确保下次展开子节点重新拉取最新数据
      tableKey.value += 1;
      nextTick(() => {
        multipleTableRef.value?.clearSelection?.();
      });
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();
//获取机构名称
function getTeamOptions(val) {
  selectDictData()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => { });
}
getTeamOptions();

function handleSortChange({ prop, order }) {
  const orderByObj = {
    commissionAmount: 1,
    commissionHouseholds: 2,
    seatsNumber: 3,
    recordedAmount: 4,
    recordedNumber: 5,
    recoveryRate: 6,
    settlementAmount: 7,
    monthReminderQuantity: 8,
    caseVolume: 9,
    reminderTotal: 10,
  };
  queryParams.value.orderBy = orderByObj[prop];
  queryParams.value.sortOrder = proxy.orderEnum[order];
  getList();
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    generationTime: getNowDate(),
    teamIdStr: [],
    teamType: undefined,
    teamLevelType: undefined,
    allQuery: false,
    ids: undefined,
  };
  lawyerOptions.value = [];
  packageNameList.value = [];
  getList();
}

//获取当前时间
function getNowDate() {
  let date = new Date();
  return `${date.getFullYear()}-${date.getMonth() + 1 > 10 ? date.getMonth() + 1 : "0" + (date.getMonth() + 1)
    }-01`;
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

const resetTeamTree = () => {
  lawyerOptions.value = [];
  queryParams.value.teamType = undefined;
};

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

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else if (checkedType.value?.[0] == "搜索结果全选") {
    nextTick(() => {
      dataList.value.length > 0 &&
        dataList.value.map((item) => {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        });
    });
  } else {
    dataList.value.length > 0 &&
      dataList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
  } else {
    queryParams.value.allQuery = false;
  }
}

//选择列表
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
  selectedArr.value = selection;
  single.value = !(selection.length > 0);
  queryParams.value.ids = ids.value;

  if (selectedArr.value.length) {
    //选择了数据时
    checkedType.value = queryParams.value.allQuery ? ["搜索结果全选"] : ["本页选中"];
    checkStatus.value.map((item) => {
      //全选/半选样式变化
      if (item.label === checkedType.value[0]) {
        item.indeterminate =
          selectedArr.value.length > 0 &&
          selectedArr.value.length < dataList.value.length;
      }
    });
  } else {
    checkedType.value = [];
  }
}

//表格行能否选择
function checkSelectable(row) {
  if (row?.__isChild) return false;
  if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
    return true;
  } else {
    return false;
  }
}

// 打开更新剩余本金弹框
function openUpdateDialog() {
  updateDialogVisible.value = true;
  updateForm.value = {
    updatePrincipalTime: "",
    updateReason: "",
  };
}

// 确认更新
function handleUpdate() {
  if (!updateForm.value.updatePrincipalTime) {
    proxy.$modal.msgWarning("请选择更新时间");
    return;
  }
  const req = JSON.parse(JSON.stringify(queryParams.value));
  if (req.teamIdStr && req.teamIdStr.length > 0) {
    req.teamIdStr = req.teamIdStr.map(item => item.split(":")[1]).join(",");
  } else {
    delete req.teamIdStr;
  }
  req.assetManageIdStr = req.packageNameList
  delete req.packageNameList;
  delete req.ids;
  updateLoading.value = true;
  updatePrincipal({
    allQuery: queryParams.value.allQuery,
    idStr: queryParams.value.ids.join(","),
    ...req,
    updatePrincipal: updateForm.value,
  }).then(res => {
    proxy.$modal.msgSuccess("更新成功");
    updateDialogVisible.value = false;
  }).catch(() => {
    proxy.$modal.msgError("更新失败");
  }).finally(() => {
    updateLoading.value = false;
  })
}

// 打开历史记录抽屉
function openHistoryDrawer() {
  historyDrawerRef.value.open();
}

const exportLoading = ref(false);
// 导出
function handleExport() {
  exportLoading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.idStr = req.ids.join(",");
  delete req.ids;
  if (req.teamIdStr && req.teamIdStr.length > 0) {
    req.teamIdStr = req.teamIdStr.map(item => item.split(":")[1]).join(",");
  } else {
    delete req.teamIdStr;
  }
  exportInstitutionalData(req).then(res => {
    const blob = new Blob([res]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '机构维度数据.xlsx';
    a.click();
    window.URL.revokeObjectURL(url);
  }).finally(() => {
    exportLoading.value = false;
  })
}
</script>

<style scoped lang="scss">
.created-time {
  display: flex;
  align-items: center;

  :deep(.el-date-editor) {
    margin-right: 15px;
  }

  :deep(.el-button) {
    padding: 8px 12px;
  }
}

.asset-dimension {
  margin-top: 40px;
  box-shadow: 0 0px 4px 0 rgba(0, 0, 0, 0.2), 0 0px 3px 0 rgba(0, 0, 0, 0.19);

  .dimension-title {
    background-color: #d5d7db;
    color: #3f3f3f;
    margin: 10px 0px 20px;
    height: 60px;
    font-size: 24px;
    line-height: 60px;
    font-weight: 700;

    .dot {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background-color: var(--theme);
      margin: 0px 10px 0px 20px;
    }
  }

  .recoery-box {
    width: 75%;
    height: 20px;
    display: inline-block;
    position: relative;
    top: 5px;

    .recoery-back {
      height: 10px;
      width: 100%;
      margin-top: 5px;
      background-color: #e2e2e2;
      border-radius: 5px;
      position: absolute;
    }

    .recoery-sch {
      height: 10px;
      margin-top: 5px;
      background-color: var(--theme);
      border-radius: 5px;
      position: absolute;
    }
  }

  .form-content {
    margin: 10px 0px;
  }

  .recoery-data {
    width: 25%;
    display: inline-block;
  }
}

.explain {
  color: #999;
}

.text-count {
  line-height: 33px;
  font-size: 14px;
  color: #333;
}

/* 子项行隐藏多选框（树形表格 level>=1） */
:deep(.el-table__row--level-1 td.el-table-column--selection .el-checkbox),
:deep(.el-table__row--level-2 td.el-table-column--selection .el-checkbox),
:deep(.el-table__row--level-3 td.el-table-column--selection .el-checkbox) {
  display: none;
}
</style>
