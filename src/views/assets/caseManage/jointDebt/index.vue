<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container">
          <el-input v-model="assetsName" placeholder="请输入名称" clearable prefix-icon="Search" style="margin-bottom: 20px">
          </el-input>
        </div>
        <div class="head-container">
          <div class="home-style" @click="clickAll">
            <el-icon><home-filled /></el-icon>
            <span class="ml5">项目</span>
          </div>
          <el-tree :data="assetsOptions" :props="{ label: 'label', children: 'children' }" :expand-on-click-node="false"
            :filter-node-method="filterNode" ref="assetsTreeRef" default-expand-all @node-click="handleNodeClick">
            <template #default="{ node }">
              <el-tooltip effect="light" :content="node.label" placement="right">
                <span class="el-tree-node__label">{{ node.label }}</span>
              </el-tooltip>
            </template>
          </el-tree>
        </div>
      </el-col>

      <el-col :span="20" :xs="24">
        <el-form class="form-content h-50" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef"
          :inline="true" label-width="82px">
          <el-form-item label="资产批次号" prop="batchNum">
            <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable
              :reserve-keyword="false" @focus="BatchList" style="width: 240px">
              <el-option v-for="item in batchs" :key="item.info" :label="item.info" :value="item.info" />
            </el-select>
          </el-form-item>
          <el-form-item label="姓名" prop="clientName">
            <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="手机号码" prop="clientPhone">
            <el-input v-model="queryParams.clientPhone" placeholder="请输入手机号码" clearable style="width: 240px"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="证件号码" prop="clientIdcard">
            <el-input v-model="queryParams.clientIdcard" placeholder="请输入证件号码" clearable style="width: 240px"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="案件ID" prop="caseId">
            <el-input v-model="queryParams.caseId" onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
              oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" placeholder="请输入案件ID" clearable
              style="width: 240px" @keyup.enter="handleQuery" />
          </el-form-item>
        </el-form>
        <div class="text-center">
          <el-button :loading="loading" type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
          <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </div>
        <!-- 查询 End -->

        <el-row class="mb10 mt10">
          <el-col :span="1.5">
            <el-button :loading="loading" type="primary" plain :disabled="single" @click="toDivision">
              共债分案
            </el-button>
          </el-col>
        </el-row>

        <!-- 全选操作 -->
        <el-row class="mb8">
          <el-checkbox-group v-model="checkedType" @change="checkedTypeChange">
            <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
              :indeterminate="item.indeterminate" />
          </el-checkbox-group>

          <div class="text-flex ml20">
            <span>剩余债权总额：</span><span class="text-danger mr10">
              {{ proxy.numFilter(statistics.totalRemainingClaims||0) }}
            </span><span>剩余债权本金：</span><span class="text-danger mr10">
              {{ proxy.numFilter(statistics.residualDebtPrincipal||0) }}
            </span>
            <span>案件数量：</span><span class="text-danger">{{ proxy.formatAmountWithComma(statistics?.caseNum || 0) }}</span>
          </div>

          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row>

        <!-- 提示 -->
        <div class="hint-flex mb8">
          <el-tooltip class="hint" effect="light" placement="bottom-start">
            <div>
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <el-icon class="info-tip-icon" :size="16"><warning-filled /></el-icon>
                <div>
                  <p>
                    注：该页面展示的是分配状态为资产未分配的案件，共债分案是指将系统中资产未分配的共债案件展示在一起然后进行指定机构分案
                  </p>
                </div>
              </div>
            </template>
          </el-tooltip>
        </div>

        <el-table v-loading="loading" :loading="loading" ref="multipleTableRef" row-key="caseId" :data="caseList" lazy
          :key="keyStaus" :default-expand-all="false" @selection-change="handleSelectionChange"
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" @expand-change="setChildren">
          <el-table-column type="selection" :selectable="checkSelectable" width="44px" align="right" />
          <el-table-column label="证件号码" align="center" key="clientIdcard" prop="clientIdcard" width="200"
            v-if="columns[0].visible">
            <template #default="scope">
              <!-- <el-icon v-if="!scope.row.children" @click="setChildren(scope.row)"><ArrowRightBold /></el-icon>
              <el-icon v-if="scope.row.children" @click="removeChildren(scope.row)"><ArrowDownBold /></el-icon> -->
              <span>{{ scope.row.clientIdcard }}</span>
            </template>
          </el-table-column>
          <el-table-column label="分配状态" align="center" key="allocatedStateStr" prop="allocatedStateStr"
            v-if="columns[1].visible" />
          <el-table-column label="资产批次号" align="center" key="batchNum" prop="batchNum" v-if="columns[2].visible" />
          <el-table-column label="产品类型" align="center" key="productName" prop="productName" v-if="columns[3].visible" />
          <el-table-column label="转让方" align="center" key="entrustingPartyName" prop="entrustingPartyName"
            v-if="columns[4].visible" />
          <el-table-column label="姓名" align="center" key="clientName" prop="clientName" v-if="columns[5].visible" />
          <el-table-column label="户籍地" align="center" key="clientCensusRegister" prop="clientCensusRegister"
            v-if="columns[6].visible" />
          <el-table-column label="手机号码" align="center" key="clientPhone" prop="clientPhone" v-if="columns[7].visible" />
          <el-table-column label="债权总金额" align="center" key="clientMoney" prop="clientMoney" v-if="columns[8].visible">
            <template #default="{ row }">
              {{ numFilter(row.clientMoney || 0) }}
            </template>
          </el-table-column>
          <el-table-column label="逾期日期（末次）" align="center" key="clientOverdueStart" prop="clientOverdueStart"
            v-if="columns[9].visible" />
          <el-table-column label="实际逾期天数" align="center" key="clientOverdueDays" prop="clientOverdueDays"
            v-if="columns[10].visible" />
          <el-table-column label="催收员" align="center" key="odvName" prop="odvName" v-if="columns[11].visible" />
          <el-table-column label="地区" align="center" key="area" prop="area" v-if="columns[12].visible" />
          <el-table-column label="跟进状态" align="center" key="followUpState" prop="followUpState"
            v-if="columns[13].visible" />
          <el-table-column label="催收状态" align="center" key="urgeState" prop="urgeState" v-if="columns[14].visible" />
          <el-table-column label="委案日期" align="center" key="entrustingCaseDate" prop="entrustingCaseDate"
            v-if="columns[15].visible" />
          <el-table-column label="退案日期" align="center" key="returnCaseDate" prop="returnCaseDate"
            v-if="columns[16].visible" />
          <el-table-column label="分配时间" align="center" key="allocatedTime" prop="allocatedTime"
            v-if="columns[17].visible" />
          <el-table-column label="未跟进天数" align="center" key="notFollowUpDay" prop="notFollowUpDay"
            v-if="columns[18].visible" />
          <el-table-column label="最后跟进时间" align="center" key="followUpAst" prop="followUpAst"
            v-if="columns[19].visible" />
        </el-table>

        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize" @pagination="getList" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="JointDebt">
import { assetOwnerTree } from "@/api/assets/assetside";
import { getBatchNums } from "@/api/assets/casemanage.js";
import {
  jointDebtList,
  getCaseCount,
  selectManageCaseId,
} from "@/api/assets/casemanage/jointDebt.js";

import { numFilter } from "@/utils/common";
import { nextTick } from "vue";

const { proxy } = getCurrentInstance();
const router = useRouter();

const assetsName = ref(""); //左侧树搜索
const assetsOptions = ref([]); //树结构数据

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  batchNum: undefined,
  clientName: undefined,
  clientPhone: undefined,
  clientIdcard: undefined,
  caseId: undefined,
  allQuery: false,
});
const showSearch = ref(false); //是否显示全部搜索条件
const single = ref(true); //按钮是否可操作
const loading = ref(false);
const flagLoading = ref(false); // 用于监听时获取数据
const total = ref(0);
const batchs = ref([]); //资产批次号
const caseList = ref([]);
const children = ref([{}]);
const keyStaus = ref(new Date().getTime())

//显示/隐藏列
const columns = ref([
  { key: 0, label: `证件号码`, visible: true },
  { key: 1, label: `分配状态`, visible: true },
  { key: 2, label: `资产批次号`, visible: true },
  { key: 3, label: `产品类型`, visible: true },
  { key: 4, label: `转让方`, visible: true },
  { key: 5, label: `姓名`, visible: true },
  { key: 6, label: `户籍地`, visible: true },
  { key: 7, label: `手机号码`, visible: true },
  { key: 8, label: `债权总金额`, visible: true },
  { key: 9, label: `逾期日期（末次）`, visible: true },
  { key: 10, label: `实际逾期天数`, visible: true },
  { key: 11, label: `催收员`, visible: true },
  { key: 12, label: `地区`, visible: true },
  { key: 13, label: `跟进状态`, visible: true },
  { key: 14, label: `催收状态`, visible: true },
  { key: 15, label: `委案日期`, visible: true },
  { key: 16, label: `退案日期`, visible: true },
  { key: 17, label: `分配时间`, visible: true },
  { key: 18, label: `未跟进天数`, visible: true },
  { key: 19, label: `最后跟进时间`, visible: true },
]);

const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const caseIds = ref([]); //列表选中证件号码集合
const selectedArr = ref([]); //列表选中集合
const statistics = ref({
  caseNum: 0,
  totalRemainingClaims: 0,
  residualDebtPrincipal: 0,
});

/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true;
  return data.label.indexOf(value) !== -1;
};

// 点击项目
function clickAll() {
  queryParams.value.pageNum = 1;
  queryParams.value.entrustingPartyId = undefined;
  queryParams.value.productName = undefined;
  getList();
}

/** 节点单击事件 */
function handleNodeClick(data) {
  queryParams.value.pageNum = 1;
  let arr = data.id.split(":");
  queryParams.value.entrustingPartyId = arr[0] == "owner" ? arr[1] : undefined;
  queryParams.value.productId = arr[0] == "proud" ? arr[1] : undefined;
  getList();
  if (checkedType.value[0] == "搜索结果全选") {
    queryParams.value.allQuery = true;
    nextTick(() => {
      getCaseCountNum()
    })
  }
}

//获取表格数据
function getList() {
  loading.value = true;
  jointDebtList(queryParams.value)
    .then((res) => {
      loading.value = false;
      res.rows.forEach((item, index) => {
        item.children = children.value;
      });
      caseList.value = res.rows;
      total.value = res.total;
      keyStaus.value = new Date().getTime()
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

function setChildren(row, openRow) {
  if (openRow) {
    loading.value = true;
  }
  let form = JSON.parse(JSON.stringify(queryParams.value));
  delete form.pageNum;
  delete form.pageSize;
  let req = {
    caseId: row.caseId,
    ...form,
  };
  selectManageCaseId(req)
    .then((res) => {
      caseList.value.forEach((item, index) => {
        if (item.id == row.id) {
          item.children = res.rows;
        }
      });
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}

//搜索
function handleQuery() {
  caseIds.value = [];
  selectedArr.value = [];
  queryParams.value.pageNum = 1;
  getList();
}

//重置搜索
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    ...queryParams.value,
    pageNum: 1,
    pageSize: 10,
    batchNum: undefined,
    clientName: undefined,
    clientPhone: undefined,
    clientIdNum: undefined,
    caseId: undefined,
  };
  caseIds.value = [];
  selectedArr.value = [];
  getList();
}

//筛选转让方下拉及产品
watch(assetsName, (val) => {
  proxy.$refs["assetsTreeRef"].filter(val);
});

//获取左侧下拉树
assetOwnerTree().then((res) => {
  assetsOptions.value = res.data;
});

//获取资产批次号
function BatchList() {
  getBatchNums().then((res) => {
    batchs.value = res.data;
  });
}

watch(() => caseList.value, (newval, preval) => {
  if (checkedType.value[0] == '本页选中') {
    checkedType.value = []
    selectedArr.value = []
    caseIds.value = []
    checkStatus.value.forEach(item => item.indeterminate = false)

  }
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable()
          .then((res) => { })
          .finally(() => {
            queryParams.value.allQuery = true;
          });
      });
    } else {
      nextTick(() => {
        getCaseCountNum()
        caseList.value?.forEach((item, index) => {
          if (caseIds.value?.includes(item.caseId)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      })
    }
  }
}, { deep: true });

//表格选中
function selectTable() {
  return new Promise((reslove, reject) => {
    try {
      caseList.value.map((item, index) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
      reslove(true);
    } catch (error) {
      reject(error);
    }
  });
}
watch(() => [selectedArr.value, checkedType], () => {
  flagLoading.value = false
  if (!flagLoading.value) {
    flagLoading.value = true
    statistics.value = {
      caseNum: 0,
      totalRemainingClaims: 0,
      residualDebtPrincipal: 0,
    };
    nextTick(() => {
      let select = selectedArr.value;
      let type = checkedType.value[0];
      let pageIds = select.map((item) => item.caseId).filter((item => item));
      //添加选择的数据
      let caseTableIds = caseList.value.map(item => item.caseId)
      caseIds.value = caseIds.value.filter(item => !caseTableIds.includes(item));
      caseIds.value = [...new Set([...caseIds.value, ...pageIds])];
      single.value = !(caseIds.value?.length > 0);
      if (caseList.value.length > 0) {
        if (type === "本页选中" || select.length > 0 || type === "搜索结果全选") {
          getCaseCountNum().then(() => {
            flagLoading.value = false
          })
        }
      }
    });
  }
}, { deep: true });


//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    caseList.value.length > 0 &&
      caseList.value.map((item) => {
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
  // caseIds.value = selection.map((item) => item.caseId);
  selectedArr.value = selection;

  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
    // checkStatus.value[0].indeterminate =
    //   selectedArr.value.length > 0 &&
    //   selectedArr.value.length < caseList.value.length;
  }

  // if (selectedArr.value.length) {
  //   //选择了案件时
  //   if (selectedArr.value.length == caseList.value.length && !checkedType.value.length) {
  //     checkedType.value[0] = "本页选中";
  //   }
  //   checkStatus.value.map((item) => {
  //     //全选/半选样式变化
  //     if (item.label === checkedType.value[0]) {
  //       item.indeterminate =
  //         selectedArr.value.length > 0 &&
  //         selectedArr.value.length < caseList.value.length;
  //     }
  //   });
  // } else {
  //   checkedType.value = [];
  // }
}

//获取案件统计数据
async function getCaseCountNum() {
  let form = JSON.parse(JSON.stringify(queryParams.value));
  delete form.pageNum;
  delete form.pageSize;
  const reqForm = { queryParams: form, allQuery: form.allQuery }
    queryParams.value.allQuery = false
    reqForm.queryParams.allQuery = false
    reqForm.caseIds = selectedArr.value.map(item => item.caseId)
  if (checkedType.value[0] == '搜索结果全选') {
    reqForm.allQuery = true
    reqForm.queryParams.allQuery = true
    queryParams.value.allQuery = true
    delete reqForm.caseIds;
  }
  await getCaseCount(reqForm).then((res) => {
    statistics.value = res.data;
  });
  return new Promise((resolve) => resolve())
}

//表格行能否选择
function checkSelectable(row, index) {
  if (
    row.children &&
    row.children.length > 0 &&
    (checkedType.value[0] === "本页选中" || checkedType.value.length === 0)
  ) {
    return true;
  } else {
    return false;
  }
}

//跳转共债分案
function toDivision() {
  let obj = {};
  if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
    obj = selectedArr.value;
  }
  obj.queryParams = queryParams.value;
  let time = new Date().getTime();
  let objStorage = {
    checkedType: checkedType.value[0] ? checkedType.value[0] : undefined,
    query: obj,
    queryParams: queryParams.value,
  };
  localStorage.setItem(`${time}`, JSON.stringify(objStorage));
  router.push({ path: `/assets/caseManage-outcase/jointDebt/division/343`, query: { time } });
}
</script>

<style lang="scss" scoped>
.home-style {
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
}

.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}

.text-flex {
  display: inline-flex;
  align-items: center;
  height: 32px;
  font-size: 14px;
  font-weight: 500;
}

.text-flex .text-danger {
  font-weight: 600;
  font-size: 16px;
  line-height: 20px;
}

.hint-item {
  font-size: 18px;
  color: #5a5e66;
  cursor: pointer;
}

.hint-flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-size: 14px;
}

.info-tip {
  border: unset;
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

:deep(.el-tree-node__label) {
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:deep(.el-table__row--level-1 .el-checkbox) {
  display: none;
}
</style>
