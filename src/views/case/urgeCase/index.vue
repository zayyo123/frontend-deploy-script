<template>
  <div class="app-container">
    <el-form
      class="form-content h-auto"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="102px"
    >
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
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
      <el-form-item label="身份证号码" prop="clientIdcard">
        <el-input
          v-model="queryParams.clientIdcard"
          placeholder="请输入身份证号码"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="催收机构" prop="cname">
        <el-select
          v-model="queryParams.cname"
          placeholder="请选择催收机构"
          clearable
          filterable
          style="width: 240px"
        >
          <el-option
            v-for="item in nameOfAgencyOption"
            :key="item.cname"
            :value="item.cname"
            :label="item.cname"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >搜索</el-button
      >
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="mt10 mb10">
      <el-button
        type="primary"
        :disabled="ids.length == 0"
        v-if="checkPermi(['case:lawsuitCase:export'])"
        plain
        @click="handleDownload()"
        >导出</el-button
      >
    </div>
    <el-tabs v-model="activeTab" @tab-change="tabChange">
      <el-tab-pane
        v-for="(item, index) in urgeStageList"
        :key="index"
        :label="`${item.code}(${item?.info >= 0 ? item.info : ''})`"
        :name="item.code"
      />
    </el-tabs>
    <div class="total-money mb10">
      <span class="mr10 initial-follow-up">{{ stageName || "" }}：</span>
      <span>案件数量:</span
      ><span class="ml10 mr10 num-color">{{ caseObj.caseCount }}</span>
      <span>初始债权总额:</span
      ><span class="ml10 mr10 num-color">{{ caseObj.entrustMoney }}</span>
      <span>初始债权本金:</span
      ><span class="ml10 mr10 num-color">{{ caseObj.residualPrincipal }}</span>
      <span>回款金额:</span
      ><span class="ml10 mr10 num-color">{{ caseObj.totalRepaymentMoney }}</span>
      <span>剩余债权本金:</span
      ><span class="ml10 mr10 num-color">{{ caseObj.syYhPrincipal }}</span>
      <span>剩余债权总额:</span
      ><span class="ml10 mr10 num-color">{{ caseObj.remainingDue }}</span>
    </div>
    <el-table
      v-loading="loading"
      class="mb10 mt10"
      ref="multipleTableRef"
      :data="caseList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="50"
        align="center"
      />
      <el-table-column
        label="案件ID"
        align="center"
        key="caseId"
        prop="caseId"
        :width="getWidth('caseId', caseList)"
      >
        <template #default="scope">
          <div class="df-center">
            <router-link
              class="text-primary"
              :to="`/assets/caseManage-details/caseDetails/${scope.row.caseId}`"
            >
              {{ scope.row.caseId }}</router-link
            >
            <caseLabel
              class="ml5"
              v-if="scope.row.labelAsset"
              :code="scope.row.labelAsset"
            />
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="跟进状态"
        align="center"
        key="followUpState"
        prop="followUpState"
      />
      <el-table-column label="催收状态" align="center" key="urgeState" prop="urgeState" />
      <el-table-column
        label="姓名"
        align="center"
        key="clientName"
        prop="clientName"
        show-overflow-tooltip
      />
      <el-table-column
        show-overflow-tooltip
        label="诉讼阶段"
        align="center"
        key="urgeStage"
        prop="urgeStage"
        width="110px"
      />
      <el-table-column label="姓名" align="center" key="clientName" prop="clientName" />
      <el-table-column
        label="身份证号码"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        width="180px"
      />
      <el-table-column
        label="初始债权总额"
        align="center"
        key="entrustMoney"
        prop="entrustMoney"
        width="110px"
      >
        <template #default="scope">
          <span>{{
            scope.row.entrustMoney ? proxy.setNumberToFixed(scope.row.entrustMoney) : `--`
          }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="剩余债权总额"
        align="center"
        key="remainingDue"
        prop="remainingDue"
        width="110px"
      >
        <template #default="scope">
          <span>{{
            scope.row.remainingDue ? proxy.setNumberToFixed(scope.row.remainingDue) : `--`
          }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="回款金额"
        align="center"
        key="totalRepaymentMoney"
        prop="totalRepaymentMoney"
      >
        <template #default="scope">
          <span>{{
            scope.row.totalRepaymentMoney
              ? proxy.setNumberToFixed(scope.row.totalRepaymentMoney)
              : `--`
          }}</span>
        </template>
      </el-table-column>
      <el-table-column
        show-overflow-tooltip
        label="回款率"
        align="center"
        key="collectionRate"
        prop="collectionRate"
      />
      <el-table-column
        show-overflow-tooltip
        label="机构"
        align="center"
        key="createName"
        prop="createName"
      />
       <el-table-column
        show-overflow-tooltip
        label="催收员"
        align="center"
        key="odvName"
        prop="odvName"
      />
       <el-table-column
        label="跟进次数"
        align="center"
        key="followCount"
        prop="followCount"
      />
      <el-table-column
        label="最近一次跟进时间"
        align="center"
        key="latestFollowUpTime"
        prop="latestFollowUpTime"
        width="160px"
      />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="LawsuitCase">
import { checkPermi } from "@/utils/permission";
import {
  getLawOption,
  getLawList,
  getStageCount,
  getStatisticsTotal,
  selectInstitutionOption,
} from "@/api/case/urgeCase";
const { proxy } = getCurrentInstance();
//请求参数
const caseObj = ref({
  caseNum: 0,
  clientMoney: 0,
  clientMoneyPrice: 0,
  repaymentMoney: 0,
  principal: 0,
  totalMoney: 0,
});
// 催收机构下拉
const nameOfAgencyOption = ref([]);
//多选字段
const checkMoreList = ref(["urgeState"]);
const checkMoreName = ref([urgeStateList]);
// 阶段名称
const stageName = ref(undefined);
//表格数据
const caseList = ref([]);
const loading = ref(false);
const total = ref(0);
const urgeStageList = ref([]);
const createNameList = ref([]);
//查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: undefined,
  clientName: undefined,
  clientIdcard: undefined,
  urgeStage: undefined,
  cname: undefined,
});
const ids = ref([]);
const activeTab = ref("全部催收状态");
// //获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.urgeStage = activeTab.value.includes("全部")
    ? undefined
    : activeTab.value;
  getLawList(queryParams.value)
    .then((res) => {
      caseList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .then(() => {
      loading.value = false;
    });
}
getList();
//动态设置宽度
function getWidth(key, list) {
  //获取指定列
  let arr = list.map((item) => {
    return item[key];
  });
  let max_width = getMaxLength(arr);
  return max_width + 80 + "px";
}
//获取最长的内容
function getMaxLength(arr) {
  return arr.reduce((acc, item) => {
    if (item) {
      let calcLen = getTextWidth(item);
      if (acc < calcLen) {
        acc = calcLen;
      }
    }
    return acc;
  }, 0);
}
// 计算内容所占宽度
function getTextWidth(str) {
  let width = 0;
  let html = document.createElement("span");
  html.innerText = str;
  html.className = "getTextWidth";
  document.querySelector("body").appendChild(html);
  width = document.querySelector(".getTextWidth").offsetWidth;
  document.querySelector(".getTextWidth").remove();
  return width;
}

//获取受理机构
function getcreateNameList() {
  getLawOption().then((res) => {
    createNameList.value = res.data;
  });
}
getcreateNameList();

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

// 获取催收机构下拉
getInstitutionOption();
function getInstitutionOption() {
  selectInstitutionOption().then((res) => {
    nameOfAgencyOption.value = res.data;
  });
}

//切换
function tabChange(name) {
  queryParams.value.pageNum = 1;
  getList();
  getStatusTotal();
  nextTick(() => {
    stageName.value = name;
  });
}

// 获取阶段数量
getStatusTotal();
function getStatusTotal() {
  const reqForm = { stage: activeTab.value.includes("全部") ? "" : activeTab.value };
  getStatisticsTotal(JSON.parse(JSON.stringify(reqForm))).then((res) => {
    caseObj.value = res.data[0];
  });
}

//获取状态数量
function getCount() {
  let reqForm = JSON.parse(JSON.stringify(queryParams.value));
  delete reqForm.pageNum;
  delete reqForm.pageSize;
  getStageCount(reqForm).then((res) => {
    urgeStageList.value = res.data;
    if (!stageName.value) {
      stageName.value = res.data[0].code;
    }
  });
}

//选择列表
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.caseId);
}

watch(caseList, () => {
  getCount();
});

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    clientName: undefined,
    clientIdcard: undefined,
    cname: undefined,
  };
  handleQuery();
}

// 导出
function handleDownload() {
  const reqForm = { ids: ids.value };
  proxy.downloadforjson(
    "/caseManage/lawsuit/case/export",
    reqForm,
    `诉讼案件_${+new Date()}.xlsx`
  );
}

// 物流状态
function writStatus(row) {
  const writStatusObj = {
    0: "在途",
    1: "揽收",
    2: "疑难",
    3: "签收",
    4: "退签",
    5: "派件",
    6: "退回",
    7: "转投",
    10: "待清关",
    11: "清关中",
    12: "已清关",
    13: "清关异常",
    14: "拒签",
  };
  return writStatusObj[row.status];
}
</script>

<style lang="scss" scoped>
.total-money {
  font-size: 14px;

  .initial-follow-up {
    color: rgb(64, 158, 255);
  }

  .num-color {
    color: red;
  }
}

.df-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
