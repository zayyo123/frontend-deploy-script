<template>
  <div class="mt20">
    <el-form :model="queryParams" ref="queryRef" :inline="true"  class="form-content h-50 mt20"
             :class="{ 'h-auto': showSearch }" label-width="96px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input
            v-model="queryParams.caseId"
            onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
            oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
            placeholder="请输入案件ID"
            clearable
            style="width: 240px"
            @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input
            v-model="queryParams.clientName"
            placeholder="请输入姓名"
            clearable
            style="width: 240px"
            @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input
            v-model="queryParams.clientIdcard"
            placeholder="请输入证件号码"
            clearable
            style="width: 240px"
            @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select
            v-model="queryParams.batchNum"
            placeholder="请输入或选择批次号"
            clearable
            filterable
            :reserve-keyword="false"
            @visible-change="BatchList"
            :loading="selectLoading"
            style="width: 240px"
        >
          <el-option
              v-for="item in batchs"
              :key="item.info"
              :label="item.info"
              :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select
            v-model="packageNameList"
            placeholder="请输入或选择资产包名称"
            clearable
            filterable
            :reserve-keyword="false"
            multiple
            collapse-tags
            collapse-tags-tooltip
            @change="changePackageName"
            style="width: 240px"
        >
          <el-option v-for="item in backList" :key="item" :label="item" :value="item"/>
        </el-select>
      </el-form-item>
      <el-form-item label="申请人" prop="registrar">
        <el-input
            v-model="queryParams.registrar"
            placeholder="请输入申请人"
            clearable
            style="width: 240px"
            @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="处理时间" prop="approveTime">
        <el-date-picker
            v-model="queryParams.approveTime"
            style="width: 240px"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="申请时间" prop="createTime">
        <el-date-picker
            v-model="queryParams.createTime"
            style="width: 240px"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="委案日期" prop="entrustingCaseDate">
        <el-date-picker
            v-model="queryParams.entrustingCaseDate"
            style="width: 240px"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="退案日期" prop="returnCaseDate">
        <el-date-picker
            v-model="queryParams.returnCaseDate"
            style="width: 240px"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="审批状态" prop="examineState">
        <el-select
            v-model="queryParams.examineState"
            multiple
            collapse-tags
            collapse-tags-tooltip
            placeholder="请输入或选择审核状态"
            clearable
            filterable
            :reserve-keyword="false"
            @visible-change="ExamineStates"
            :loading="selectLoading"
            style="width: 240px"
        >
          <el-option
              v-for="item in ExamineOptions"
              :key="item.info"
              :label="item.info"
              :value="item.info"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="handle-div mt20 mb8">
      <el-row v-if="activeTab == 2">
        <el-col :span="1.5">
          <el-button v-if="checkPermi(['assets:caseApprove:stagePass'])" type="success" plain
                     :disabled="single || loading" @click="handle(1)">通过
          </el-button>
          <el-button v-if="checkPermi(['assets:caseApprove:stageNotpass'])" type="warning" plain
                     :disabled="single || loading" @click="handle(0)">不通过
          </el-button>
        </el-col>
      </el-row>
    </div>

    <el-row>
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :disabled="caseList.length === 0">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
                     :indeterminate="item.indeterminate"/>
      </el-checkbox-group>

      <div class="text-flex ml20">
        <span>案件量（件）：</span>
        <span class="text-danger">{{ proxy.formatAmountWithComma(statistics.caseNum || 0) }}</span>
      </div>

      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="待处理" name="2"></el-tab-pane>
      <el-tab-pane label="已同意" name="0"></el-tab-pane>
      <el-tab-pane label="未同意" name="1"></el-tab-pane>
      <el-tab-pane label="全部" name="全部"></el-tab-pane>
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="caseList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="案件ID" align="left" key="id" prop="id" v-if="columns[0].visible">
        <template #default="scope">
          <router-link class="text-primary" v-if="scope.row.button == 0"
                       :to="`/assets/caseManage-details/caseDetails/${scope.row.caseId}`">{{ scope.row.caseId }}</router-link>
          <span v-else>{{ scope.row.caseId }}</span>
        </template>
      </el-table-column>
      <el-table-column label="批次号" align="center" key="batchNum" prop="batchNum" width="170" v-if="columns[1].visible" />
      <el-table-column label="资产包名称" align="center" key="packageName" prop="packageName" width="100" v-if="columns[2].visible" />
      <el-table-column label="转让方" align="center" key="entrustingPartyName" prop="entrustingPartyName"
                       v-if="columns[3].visible" />
      <el-table-column label="产品类型" align="center" key="productName" prop="productName" show-overflow-tooltip
                       v-if="columns[4].visible" />
      <el-table-column label="姓名" align="center" key="clientName" prop="clientName" show-overflow-tooltip
                       v-if="columns[5].visible" />
      <el-table-column label="证件类型" align="center" key="clientIdType" prop="clientIdType" v-if="columns[6].visible" />
      <el-table-column label="证件号码【户籍地】" align="center" key="clientIdcard" prop="clientIdcard" v-if="columns[7].visible"
                       width="200">
        <template #default="scope">
          <div>{{ scope.row.clientIdcard }}</div>
          <div class="table-text-ellipsis">
            {{ `【${scope.row.clientCensusRegister || "--"}】` }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="机构名称" align="center" key="teamName" prop="teamName" v-if="columns[8].visible" />
      <el-table-column label="委外批次号" align="center" key="entrustingCaseBatchNum" width="170" prop="entrustingCaseBatchNum"
                       v-if="columns[9].visible" />
      <el-table-column label="申请人" align="center" key="applicant" prop="applicant" v-if="columns[10].visible" />
      <el-table-column label="申请时间" align="center" key="applyDate" prop="applyDate" width="100"
                       v-if="columns[11].visible" />
      <el-table-column label="申请原因" align="center" key="reason" prop="reason" :show-overflow-tooltip="true" v-if="columns[12].visible" width="280"/>
      <el-table-column label="委案日期" align="center" key="entrustingCaseDate" prop="entrustingCaseDate" width="160"
                       v-if="columns[13].visible" />
      <el-table-column label="退案日期" align="center" key="returnCaseDate" prop="returnCaseDate" width="160"
                       v-if="columns[14].visible" />
      <el-table-column label="分期期数" align="center" key="stagingNum" prop="stagingNum" v-if="columns[15].visible" />
      <el-table-column label="每期还款时间" align="center" key="repaymentDate" prop="repaymentDate" width="110"
                       v-if="columns[16].visible" />
      <el-table-column label="每期还款金额" align="center" key="repaymentMonthly" prop="repaymentMonthly" width="110"
                       v-if="columns[17].visible">
        <template #default="{ row }">
          {{ numFilter(row.repaymentMonthly || 0) }}
        </template>
      </el-table-column>

      <el-table-column label="处理状态" align="center" key="approveStart" prop="approveStart" :formatter="approveStartChange"
                       v-if="columns[18].visible" />
      <el-table-column label="处理时间" align="center" key="approveTime" prop="approveTime" width="100"
                       v-if="columns[19].visible" />
      <el-table-column label="审核状态" align="center" key="examineState" prop="examineState" v-if="columns[20].visible">
        <template #default="scope">
          <el-popover placement="bottom" :width="550" :ref="`popover-${scope.$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(scope.row)" type="text">{{
                  scope.row.examineState
                }}</el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column width="200" property="approveTime" label="处理时间" />
              <el-table-column property="reviewer" label="处理人" :show-overflow-tooltip="true" />
              <el-table-column property="approveStartInfo" label="处理状态" />
              <el-table-column width="150" property="refuseReason" v-if="scope.row.examineState == '未通过'" label="原因" />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="150px">
        <template #default="{ row }">
          <el-button v-if="row.approveStart === null && checkPermi(['assets:caseApprove:stagePass'])
            " type="primary" link :disabled="loading|| row.authority == 0" @click="handle(1, row)">通过</el-button>
          <el-button v-if="row.approveStart === null && checkPermi(['assets:caseApprove:stageNotpass'])
            " type="primary" link :disabled="loading|| row.authority == 0" @click="handle(0, row)">不通过</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
                @pagination="getList" />
    <!-- 案件不通过信息 -->
    <ToolTipBoxDialog ref="toolTipBoxDialogRef" align="right" confirmText="不通过" @submit="setUnpass"
                      @cancel="listCancel"/>

    <!-- 审核不通过 -->
    <el-dialog title="审核不通过" v-model="open" width="600px" append-to-body :before-close="cancel"
               :close-on-click-modal="false">
      <el-form :model="form" ref="formRef">
        <el-form-item label="审核原因" prop="reason">
          <el-input v-model="form.reason" type="textarea" show-word-limit maxlength="300" placeholder="请输入"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="notPass">确定审核</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 图片预览 -->
    <el-image-viewer ref="imageView" v-if="showImageViewer" hide-on-click-modal :url-list="[url]" @close="close"/>
  </div>
</template>

<script setup>
import {
  stagingList,
  stagesPass,
  stagesnotPass,
  getProce,
  stagingDetermine,
} from "@/api/assets/caseApprove/stages";
import { getPackName } from "@/api/assets/asset/asset";
import { getBatchNums } from "@/api/assets/casemanage";

import {checkPermi} from "@/utils/permission";
import {numFilter} from "@/utils/common";
const emit = defineEmits();
const {proxy} = getCurrentInstance();
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
});
const gridData = ref([]);
const single = ref(true);
const showSearch = inject("showSearch");
const checkedType = ref([]);
const checkStatus = ref([
  {label: "本页选中", is_settle: "1", indeterminate: false},
  {label: "搜索结果全选", is_settle: "2", indeterminate: false},
]);
const ids = ref([]);
const selectedArr = ref([]);
const statistics = ref({
  caseNum: 0,
});
const activeTab = ref("2");

const caseList = ref([]);
const loading = ref(false);
const total = ref(0);

const open = ref(false);
const form = ref({});
const subloading = ref(false);
const packageNameList = ref([]);
const backList = ref([]);
const selectLoading = ref(false);
const batchs = ref([]);
const rangFields = ["approveTime", "createTime", "entrustingCaseDate", "returnCaseDate"]; //范围字段
const byStagesList = ref([]);

//列显示/隐藏
const columns = ref([
  { key: 0, label: `案件ID`, visible: true },
  {key: 1, label: `批次号`, visible: true},
  {key: 2, label: `资产包名称`, visible: true},
  {key: 3, label: `转让方`, visible: true},
  {key: 4, label: `产品类型`, visible: true},
  {key: 5, label: `姓名`, visible: true},
  {key: 6, label: `证件类型`, visible: true},
  {key: 7, label: `证件号码【户籍地】`, visible: true},
  {key: 8, label: `机构名称`, visible: true},
  {key: 9, label: `委外批次号`, visible: true},
  {key: 10, label: `申请人`, visible: true},
  {key: 11, label: `申请时间`, visible: true},
  {key: 12, label: `申请原因`, visible: true},
  {key: 13, label: `委案日期`, visible: true},
  {key: 14, label: `退案日期`, visible: true},
  {key: 15, label: `分期期数`, visible: true},
  {key: 16, label: `每期还款时间`, visible: true},
  {key: 17, label: `每期还款金额`, visible: true},
  {key: 18, label: `处理状态`, visible: true},
  {key: 19, label: `处理时间`, visible: true},
  {key: 20, label: `审核状态`, visible: true},
]);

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

//处理状态 0-通过，1-不通过,null=待处理
function approveStartChange(row) {
  if (row.approveStart === null) {
    return "待处理";
  }
  return ["已同意", "未同意"][row.approveStart];
}

//清除查询
function resetIds() {
  ids.value = [];
  selectedArr.value = []
}

//选择列表
function handleSelectionChange(selection) {
  // ids.value = selection.map((item) => item.id);
  // single.value = !(selection.length > 0);
  selectedArr.value = selection;

  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
    // checkStatus.value[0].indeterminate =
    //   selectedArr.value.length > 0 && selectedArr.value.length < caseList.value.length;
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

//不通过取消
function listCancel() {
  getList(queryParams.value)
}

//获取列表
function getList() {
  if (queryParams.value.allQuery === undefined) {
    queryParams.value.allQuery = checkedType.value[0] === "搜索结果全选" ? true : false;
  }
  queryParams.value.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  loading.value = true;
  let req = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
  stagingList(req)
      .then((res) => {
        caseList.value = res.rows;
        total.value = res.total;
        loading.value = false;
      })
      .catch(() => {
        loading.value = false;
      });
}
getList();

//获取批次号
function BatchList(val) {
  if (!val) return;
  selectLoading.value = true;
  getBatchNums()
      .then((res) => {
        batchs.value = res.data;
      })
      .finally(() => {
        selectLoading.value = false;
      });
}
//tab
function tabChange(val) {
  selectedArr.value = [];
  ids.value = [];
  nextTick(() => {
    getList(queryParams.value);
  });
}

//气泡框展示
function showPopover(row) {
  let req = {
    id: row.id,
  };
  getProce(req)
      .then((res) => {
        gridData.value = res.rows;
      })
      .catch(() => {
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

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    uid: undefined,
    entrustingCaseDate: [],
    entrustingBatchNum: undefined,
    cname: undefined,
    totalAmount1: undefined,
    totalAmount2: undefined,
    caseQuantity1: undefined,
    caseQuantity2: undefined,
    packageNameList: undefined,
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  ids.value = [];
  selectedArr.value = []
  packageNameList.value = [];
  handleQuery();
}

//审核操作
function handle(type, row) {
  let req = {
    queryParam: {
      allQuery: false,
    },
  };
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
    }
  }
  if (type) {
    loading.value = true;
    stagingDetermine(req).then((res) => {
      loading.value = false;
      if (res.data.state == 0) {
        //通过
        proxy.$modal
            .confirm("此操作将通过选中的申请, 是否继续?")
            .then(function () {
              loading.value = true;
              return stagesPass(req);
            })
            .then(() => {
              getList(queryParams.value);
              proxy.$modal.msgSuccess("操作成功！");
            }).catch(() => {
          loading.value = false;
        });
      } else {
        loading.value = true;
        proxy.$refs['toolTipBoxDialogRef'].opendialog({
          tipMsg: '催员在申请分期时，资管业务人员审批未及时，退案后再审批，将会出现分期金额数据出现异常，请点击不通过进行处理',
          params: res.data?.dataList ?? []
        })
      }
    });
  } else {
    reset();
    Object.assign(form.value, req);
    open.value = true;
  }
}

//设置
function setUnpass(data) {
  checkedType.value = [];
  ids.value = data;
  proxy.$refs["multipleTableRef"].clearSelection();
  getList(queryParams.value);
  caseList.value.forEach((item, index) => {
    if (ids.value.includes(item.id)) {
      proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
    }
  })
  handle(0)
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
  loading.value = false
  open.value = false;
}

//提交审核不通过
function notPass() {
  form.value.reason = form.value.reason == "" ? undefined : form.value.reason;
  subloading.value = true;
  stagesnotPass(form.value)
      .then(() => {
        subloading.value = false;
        proxy.$modal.msgSuccess("操作成功！");
        cancel();
        getList(queryParams.value);
      })
      .finally(() => {
        subloading.value = false;
      });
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

//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString();
}
//获取资产包
function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data;
  });
}
getPackList();

//查看凭证
function openVoucher(row) {
  // proxy.$modal.loading("正在查询用户凭证，请稍候...");
  if (row.repaymentProof) {
    url.value = row.repaymentProof;
    showImageViewer.value = true;
    // window.open(row.repaymentProof, "_blank");
  } else {
    proxy.$modal.msgError("该案件没有凭证");
  }
}

watch(caseList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable()
            .then((res) => {
            })
            .finally(() => {
              queryParams.value.allQuery = true;
            });
      });
    } else {
      // proxy.$refs["multipleTableRef"].toggleAllSelection();
      nextTick(() => {
        caseList.value?.forEach((item, index) => {
          if (ids.value?.includes(item.id)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      });
    }
  }
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let type = newval[1][0];
    let select = newval[0];
    let pageIds = select.map((item) => item.id).filter((item) => item);
    //添加选择的数据
    let caseTableIds = caseList.value.map((item) => item.id);
    ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
    if (type === "搜索结果全选") {
      statistics.value.caseNum = props.total;
    } else if (type === "本页选中" || ids.value?.length > 0) {
      statistics.value.caseNum = ids.value?.length;
    } else {
      statistics.value = {
        caseNum: 0,
      };
    }
  });
});

defineExpose({
  getList,
  resetIds
});
</script>

<style lang="scss" scoped>
.handle-div {
  position: relative;
  display: flex;
  height: 32px;
}

.form-content {
  overflow: hidden;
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

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

.text-color {
  color: var(--el-color-primary);
}
.text-Stages {
  font-size: 16px;
  margin-bottom: 16px;
}
</style>
