<template>
  <div class="mt20">
    <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="96px">
      <el-form-item label="委案日期" style="width: 336px">
        <el-date-picker v-model="queryParams.entrustingCaseDate" value-format="YYYY-MM-DD" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingBatchNum">
        <el-select v-model="queryParams.entrustingBatchNum" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择委案批次号" clearable filterable :reserve-keyword="false" @visible-change="BatchList"
          :loading="selectLoading" style="width: 240px">
          <el-option v-for="item in batchs" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="机构名称" prop="cname">
        <el-input v-model="queryParams.cname" clearable @keyup.enter="handleQuery" placeholder="请输入机构名称"
          style="width: 240px" />
      </el-form-item>
      <el-form-item label="债权总金额" style="width: 336px">
        <el-row>
          <el-col :span="11">
            <el-input v-model="queryParams.totalAmount1" clearable />
          </el-col>
          <el-col :span="2" class="text-center">
            <span>-</span>
          </el-col>
          <el-col :span="11">
            <el-input v-model="queryParams.totalAmount2" clearable />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="审批状态" prop="examineState">
        <el-select v-model="queryParams.examineState" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择审核状态" clearable @visible-change="ExamineStates" :loading="selectLoading"
          style="width: 240px">
          <el-option v-for="item in ExamineOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="案件量" style="width: 336px">
        <el-row>
          <el-col :span="11">
            <el-input v-model="queryParams.caseQuantity1" clearable />
          </el-col>
          <el-col :span="2" class="text-center">
            <span>-</span>
          </el-col>
          <el-col :span="11">
            <el-input v-model="queryParams.caseQuantity2" clearable />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item>
        <el-button :loading="loading" type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button v-if="checkPermi(['assets:caseApprove:allocatPass']) && activeTab == '2'" type="success" plain
          :loading="loading" :disabled="single || loading" @click="handle(1)">通过</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button v-if="checkPermi(['assets:caseApprove:allocatNotPass']) && activeTab == '2'" type="warning" plain
          :loading="loading" :disabled="single || loading" @click="handle(0)">不通过</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button v-if="checkPermi(['assets:caseApprove:downloadDetailsBatch'])" type="primary" :loading="loading"
          :disabled="single || loading" @click="downloadDetails()">批量下载案件明细</el-button>
      </el-col>
    </el-row>

    <el-row class="mb8">
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :loading="loading"
        :disabled="caseList.length === 0">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
          :indeterminate="item.indeterminate" />
      </el-checkbox-group>

      <right-toolbar :columns="columns" @queryTable="getList" :types="[2, 3]"></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="待处理" name="2" />
      <el-tab-pane label="已同意" name="0" />
      <el-tab-pane label="未同意" name="1" />
      <el-tab-pane label="已退案关闭" name="4" />
      <el-tab-pane label="全部" name="全部" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="caseList" @selection-change="handleSelectionChange"
      @sort-change="sortChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="ID" align="center" key="id" prop="id" v-if="columns[0].visible" />
      <el-table-column label="分案模式" align="center" key="allocationWay" prop="allocationWay"
        :formatter="allocationWayFor" v-if="columns[1].visible" />
      <el-table-column label="委案批次号" align="center" key="entrustingBatchNum" prop="entrustingBatchNum" width="110"
        v-if="columns[2].visible">
        <template #default="{ row }">
          <el-button type="text" v-loading="loading" @click="toEntrustingBatchNum(row.entrustingBatchNum)">
            {{ row.entrustingBatchNum }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="分配案件量" align="center" key="caseQuantity" prop="caseQuantity" width="110"
        sortable="caseQuantity" v-if="columns[3].visible">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.caseQuantity || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="共债案件户数" align="center" key="totalJointDebNum" prop="totalJointDebNum" width="110"
        v-if="columns[4].visible">
        <template #default="{ row }">
          <span>{{ row.totalJointDebNum == null ? '--' : proxy.formatAmountWithComma(row.totalJointDebNum) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="委托总金额" align="center" key="totalAmount" prop="totalAmount" width="110"
        sortable="totalAmount" v-if="columns[5].visible">
        <template #default="{ row }">
          {{ proxy.numFilter(row.totalAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="回款目标" align="center" key="targetBackMoney" prop="targetBackMoney" width="90" :formatter="(row) =>
        row.targetBackMoney ? `${setNumberToFixedThree(row.targetBackMoney)}%` : '--'" v-if="columns[6].visible" />
      <el-table-column label="回款目标金额" align="center" key="targetBackMoney" prop="targetBackMoney" width="90" :formatter="(row) =>
        row.targetBackMoney ? `${setNumberToFixedThree(row.targetBackMoney)}%` : '--'" v-if="columns[7].visible" />
      <el-table-column label="机构类别" align="center" key="category" prop="category" v-if="columns[8].visible" />
      <el-table-column label="机构名称" align="center" key="cname" prop="cname" v-if="columns[9].visible" />
      <el-table-column label="操作人" align="center" key="applicant" prop="applicant" v-if="columns[10].visible" />
      <el-table-column label="申请时间" align="center" key="applyDate" prop="applyDate" width="100"
        v-if="columns[11].visible" />
      <el-table-column label="退案时间" align="center" key="returnCaseDate" prop="returnCaseDate" width="100"
        v-if="columns[12].visible" />
      <el-table-column label="委案时间" align="center" key="entrustingCaseDate" prop="entrustingCaseDate" width="100"
        v-if="columns[13].visible" />
      <el-table-column label="处理时间" align="center" key="approveTime" prop="approveTime" width="100"
        v-if="columns[14].visible" />
      <el-table-column label="处理状态" align="center" key="state" prop="state" v-if="columns[15].visible" />
      <el-table-column label="审核状态" align="center" width="120px" key="examineState" prop="examineState"
        v-if="columns[16].visible">
        <template #default="{ row, $index }">
          <el-popover placement="bottom" :width="550" :ref="`popover-${$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(row)" type="text">{{ row.examineState }}</el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column width="200" property="approveTime" label="处理时间" />
              <el-table-column property="reviewer" label="处理人" show-overflow-tooltip />
              <el-table-column property="approveStartInfo" label="处理状态" />
              <el-table-column width="150" property="refuseReason" label="原因" v-if="row.examineState == '未通过'" />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="分案结果" align="center" key="allocationUpshot" prop="allocationUpshot" min-width="90"
        v-if="columns[17].visible">
        <template #default="{ row }">
          <el-tooltip v-if="row.allocationUpshot == 1 || row.allocationUpshot == 2" effect="dark" content="点击下载失败数据及原因"
            placement="top-start">
            <el-button type="primary" link @click="downFail(row.failFileUrl)">
              {{ allocationUpshotFor(row.allocationUpshot) }}
            </el-button>
          </el-tooltip>
          <span v-else>
            {{ allocationUpshotFor(row.allocationUpshot) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="220px">
        <template #default="{ row }">
          <div v-if="row.examineState != '已退案关闭'">
            <el-button :loading="loading" type="primary" @click="handle(1, row)" link
              :disabled="loading || row.authority == 0"
              v-if="row.approveStart == null && checkPermi(['assets:caseApprove:allocatPass']) && row.allocationUpshot !== 1">通过</el-button>
            <el-button :loading="loading" type="primary" @click="handle(0, row)" link
              :disabled="loading || row.authority == 0"
              v-if="row.approveStart == null && checkPermi(['assets:caseApprove:allocatNotPass']) && row.allocationUpshot !== 1">不通过</el-button>
            <el-button :loading="loading" :disabled="loading" @click="downloadDetails(row)" type="primary" link
              v-if="row.allocationUpshot != 1 && checkPermi(['assets:caseApprove:downloadDetails'])">下载明细</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 审核不通过 -->
    <el-dialog title="审核不通过" v-model="open" width="600px" :before-close="cancel" append-to-body>
      <el-form :model="form" ref="formRef">
        <el-form-item label="审核原因" prop="reason">
          <el-input v-model="form.reason" type="textarea" placeholder="请输入" show-word-limit maxlength="300" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="notPass">确定审核</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  allocatedList,
  allocatednotPass,
  allocatedPass,
  getExamineStates,
  getEntrustingCaseBatchNums,
  getProce,
} from "@/api/assets/caseApprove/allocated";
import { setNumberToFixed, setNumberToFixedThree } from "@/utils/common.js";

import { checkPermi } from "@/utils/permission";

const { proxy } = getCurrentInstance();
const rangFields = ["entrustingCaseDate"]; //范围字段
const selectLoading = ref(false);
const batchs = ref([]);
const gridData = ref([]);
const ExamineOptions = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  entrustingCaseDate: [],
  entrustingBatchNum: undefined,
  cname: undefined,
  totalAmount1: undefined,
  totalAmount2: undefined,
  examineState: undefined,
  caseQuantity1: undefined,
  caseQuantity2: undefined,
  allQuery: false,
});

const single = ref(true);
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const activeTab = ref("2");
const ids = ref([]);
const selectedArr = ref([]);
const caseList = ref([]);
const loading = ref(false);
const total = ref(0);

const open = ref(false);
const form = ref({});
const subloading = ref(false);

//列显示/隐藏
const columns = ref([
  { key: 0, label: `ID`, visible: true },
  { key: 1, label: `分案模式`, visible: true },
  { key: 2, label: `委案批次号`, visible: true },
  { key: 3, label: `分配案件量`, visible: true },
  { key: 4, label: `共债案件户数`, visible: true },
  { key: 5, label: `委托总金额`, visible: true },
  { key: 6, label: `回款目标`, visible: true },
  { key: 7, label: `回款目标金额`, visible: true },
  { key: 8, label: `机构类别`, visible: true },
  { key: 9, label: `机构名称`, visible: true },
  { key: 10, label: `操作人`, visible: true },
  { key: 11, label: `申请时间`, visible: true },
  { key: 12, label: `退案时间`, visible: true },
  { key: 13, label: `委案时间`, visible: true },
  { key: 14, label: `处理时间`, visible: true },
  { key: 15, label: `处理状态`, visible: true },
  { key: 16, label: `审核状态`, visible: true },
  { key: 17, label: `分案结果`, visible: true },
]);

//获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  if (queryParams.value.entrustingBatchNum && queryParams.value.entrustingBatchNum.length > 0) {
    req.entrustingBatchNum = String(queryParams.value.entrustingBatchNum);
  }
  if (queryParams.value.examineState && queryParams.value.examineState.length > 0) {
    req.examineState = String(queryParams.value.examineState);
  }
  const reqForm = proxy.addFieldsRange(req, rangFields)
  allocatedList(reqForm).then((res) => {
    caseList.value = res.rows;
    total.value = res.total;
  }).finally(() => {
    selectedArr.value = [];
    ids.value = [];
    loading.value = false;
  });
}
getList();

// 跳转委案详情
function toEntrustingBatchNum(batchNum) {
  const path = ``
  const query = { batchNum }
  router.push({ path, query })
}

//获取批次号
function BatchList(val) {
  if (!val) return;
  selectLoading.value = true;
  getEntrustingCaseBatchNums()
    .then((res) => {
      batchs.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

//获取审核状态下拉
function ExamineStates(val) {
  if (!val) return;
  selectLoading.value = true;
  getExamineStates()
    .then((res) => {
      ExamineOptions.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

// 排序
function sortChange({ prop, order }) {
  const orderByObj = { caseQuantity: 1, totalAmount: 2 }
  queryParams.value.orderBy = orderByObj[prop]
  queryParams.value.sortOrder = proxy.orderEnum[order]
  getList();
}
//tab
function tabChange(val) {
  selectedArr.value = [];
  ids.value = [];
  nextTick(() => {
    handleQuery();
  });
}

//气泡框展示
function showPopover(row) {
  let req = { id: row.id };
  getProce(req).then((res) => {
    gridData.value = res.rows;
  }).catch(() => {
    loading.value = false;
  });
}

//搜索
function handleQuery() {
  ids.value = [];
  selectedArr.value = []
  queryParams.value.pageNum = 1;
  getList();
}
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    entrustingCaseDate: [],
    entrustingBatchNum: undefined,
    cname: undefined,
    totalAmount1: undefined,
    totalAmount2: undefined,
    caseQuantity1: undefined,
    caseQuantity2: undefined,
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  ids.value = [];
  selectedArr.va
  //重置
  lue = []
  handleQuery();
}

// 下载明细
function downloadDetails(row) {
  const downloadIds = row ? [row.id] : ids.value;
  let req = null;
  if (queryParams.value.allQuery) {
    req = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
    if (queryParams.value.entrustingBatchNum && queryParams.value.entrustingBatchNum.length > 0) {
      req.entrustingBatchNum = String(queryParams.value.entrustingBatchNum);
    }
    if (queryParams.value.examineState && queryParams.value.examineState.length > 0) {
      req.examineState = String(queryParams.value.examineState);
    }
  } else {
    req =
      ids.value.length > 0
        ? { ids: downloadIds }
        : JSON.parse(JSON.stringify(queryParams.value));
  }
  if (row) {
    req = { ids: downloadIds };
  }
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  proxy.downloadforjson("/caseManage/approve/exportCaseDetails", req, `明细_${year}-${month}-${day}.xlsx`)
    .then((res) => {
      if (res.code == 500) {
        proxy.$modal.msgWarning(res.msg);
      } else {
        proxy.$modal.msgSuccess("操作成功");
      }
    })
    .catch((err) => {
      proxy.$modal.msgError(err.mssage);
    });
}

//审核操作
function handle(type, row) {
  if (!loading.value) {
    let req = { queryParam: { allQuery: false } };
    if (row) {
      //操作栏
      req.ids = [row.id];
    } else {
      if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
        req.ids = ids.value;
      } else {
        req.queryParam = JSON.parse(JSON.stringify(queryParams.value));
        req.queryParam.pageNum = undefined;
        req.queryParam.pageSize = undefined;
        req.queryParam.entrustingBatchNum = queryParams.value.entrustingBatchNum
          .length
          ? String(queryParams.value.entrustingBatchNum)
          : undefined;
        req.queryParam.examineState = queryParams.value.examineState.length
          ? String(queryParams.value.examineState)
          : undefined;
        req.queryParam = proxy.addFieldsRange(req.queryParam, rangFields);
      }
    }
    if (type) {
      //通过
      proxy.$modal
        .confirm("此操作将通过选中的申请, 是否继续?")
        .then(function () {
          loading.value = true
          return allocatedPass(req);
        })
        .then(() => {
          getList();
          proxy.$modal.msgSuccess("操作成功！");
        }).catch(() => {
          loading.value = false;
        });
    } else {
      reset();
      Object.assign(form.value, req);
      open.value = true;
    }
  }
}

//提交审核不通过
function notPass() {
  form.value.reason = form.value.reason == "" ? undefined : form.value.reason;
  subloading.value = true;
  allocatednotPass(form.value)
    .then(() => {
      subloading.value = false;
      getList();
      proxy.$modal.msgSuccess("操作成功！");
      cancel();
    })
    .finally(() => {
      subloading.value = false;
    });
}

//重置取消审核表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    reason: undefined,
  };
}

//取消审核不通过
function cancel() {
  if (subloading.value) return false;
  reset();
  open.value = false;
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else if (checkedType.value?.[0] == '搜索结果全选') {
    nextTick(() => {
      caseList.value.length > 0 &&
        caseList.value.map((item) => {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        });
    })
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
  selectedArr.value = selection;

  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
}

//表格行能否选择
function checkSelectable() {
  if (queryParams.value.allQuery) {
    return false;
  } else {
    return true;
  }
}

//分案模式 0-快速分案，1-规则分案，2-共债分案，3-模板分案
function allocationWayFor(row) {
  return ["快速分案", "规则分案", "共债分案", "模板分案"][row.allocationWay];
}


//分案结果 0-成功，1-失败，2-部分成功
function allocationUpshotFor(status) {
  return ["成功", "失败", "部分成功"][status];
}

//下载失败结果
function downFail(url) {
  if (!url || url == "") {
    proxy.$modal.msgWarning("暂无资料下载，请联系管理员～");
    return false;
  }
  window.open(url);
}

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

watch(selectedArr, (newval) => {
  nextTick(() => {
    let select = newval;
    let pageIds = select.map((item) => item.id).filter((item => item));
    //添加选择的数据
    let caseTableIds = caseList.value.map(item => item.id)
    ids.value = ids.value.filter(item => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
  });
});


watch(caseList, (newval, preval) => {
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
        caseList.value?.forEach((item, index) => {
          if (ids.value?.includes(item.id)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      })
    }
  }
});
</script>

<style lang="scss" scoped>
:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}
</style>
