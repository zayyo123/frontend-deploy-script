<template>
  <div>
    <div class="handle-div mt20 mb10">
      <el-button
        v-if="activeTab === '2' && checkPermi(['assets:caseApprove:notpass'])"
        type="warning"
        plain
        :disabled="single || loading"
        @click="approveHandle"
        >不通过</el-button
      >
      <el-button
        v-if="
          activeTab === '0' &&
          settleState == '结清还款' &&
          checkPermi(['assets:caseApprove:Prove'])
        "
        type="primary"
        plain
        :disabled="single || loading"
        @click="createSettleProve"
        >下发结清证明</el-button
      >
      <!-- <div class="top-right-btn">
        <el-radio-group class="mr20" v-model="settleState" @change="settleStateChange">
          <el-radio label="全部">全部</el-radio>
          <el-radio label="部分还款">部分还款</el-radio>
          <el-radio label="结清还款">结清还款</el-radio>
        </el-radio-group>
        <el-button
          icon="Download"
          :disabled="single"
          v-if="checkPermi(['assets:caseApprove:caseExport'])"
          @click="download"
          >导出</el-button
        >
      </div> -->
    </div>

    <!-- <el-row>
      <el-checkbox-group
        v-model="checkedType"
        @change="checkedTypeChange"
        :disabled="caseList.length === 0"
      >
        <el-checkbox
          v-for="item in checkStatus"
          :key="item.label"
          :label="item.label"
          :indeterminate="item.indeterminate"
        />
      </el-checkbox-group>

      <div class="text-flex ml20">
        <span>案件量（件）：</span>
        <span class="text-danger">{{ ids?.length > 0?statistics.caseNum:0 }}</span>
        <span class="ml10">还款总金额（元）：</span>
        <span class="text-danger">{{ statistics.caseNum > 0?statistics.payMoney:0 }}</span>
      </div>

      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      ></right-toolbar>
    </el-row> -->

    <!-- <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange"> -->
      <!--  0-通过，1-未通过，2-待处理  -->
      <!-- <el-tab-pane label="待处理" name="2"></el-tab-pane>
      <el-tab-pane label="已同意" name="0"></el-tab-pane>
      <el-tab-pane label="未同意" name="1"></el-tab-pane>
      <el-tab-pane label="全部" name="全部"></el-tab-pane>
    </el-tabs> -->

    <el-table
      v-loading="loading"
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
        key="id"
        prop="id"
        v-if="columns[0].visible"
      >
        <template #default="scope">
          <router-link
            class="text-primary"
            v-if="scope.row.button == 0"
            :to="`/assets/caseManage-details/caseDetails/${scope.row.caseId}`"
            >{{ scope.row.caseId }}</router-link
          >
          <span v-else>{{ scope.row.caseId }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="资产批次号"
        align="center"
        key="batchNum"
        prop="batchNum"
        width="180"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="转让方"
        align="center"
        key="entrustingPartyName"
        prop="entrustingPartyName"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="姓名"
        align="center"
        key="clientName"
        prop="clientName"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="证件类型"
        align="center"
        key="clientIdType"
        prop="clientIdType"
        v-if="columns[16].visible"
      />
      <el-table-column
        label="证件号码"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        width="175px"
        v-if="columns[4].visible"
      />
      <!-- <el-table-column label="机构名称" align="center" key="outsourcingTeamName" prop="outsourcingTeamName" v-if="columns[5].visible" show-overflow-tooltip /> -->
      <el-table-column
        label="委案批次号"
        align="center"
        width="140"
        key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="资产包名称"
        align="center"
        width="140"
        key="packageName"
        prop="packageName"
        v-if="columns[21].visible"
      />
      <el-table-column
        label="申请人"
        align="center"
        key="registrar"
        prop="registrar"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="申请时间"
        align="center"
        key="createTime"
        prop="createTime"
        width="100"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="还款金额"
        align="center"
        key="repaymentMoney"
        prop="repaymentMoney"
        v-if="columns[8].visible"
      >
        <template #default="{ row }"> {{ numFilter(row.repaymentMoney || 0) }} </template>
      </el-table-column>
      <el-table-column
        label="还款渠道"
        align="center"
        key="repaymentMode"
        prop="repaymentMode"
        v-if="columns[9].visible"
      />
      <el-table-column
        label="还款类型"
        align="center"
        key="repaymentType"
        prop="repaymentType"
        v-if="columns[10].visible"
      />
      <el-table-column
        label="交易时间"
        align="center"
        key="repaymentDate"
        prop="repaymentDate"
        width="110"
        v-if="columns[11].visible"
      />
      <el-table-column label="对方户名" align="center" key="transferorName" prop="transferorName" v-if="columns[12].visible" />
      <el-table-column label="对方账号" align="center" key="accountNumber" prop="accountNumber" v-if="columns[13].visible" />
      <el-table-column label="对方开户机构" align="center" key="ycAccountAgency" prop="ycAccountAgency" v-if="columns[14].visible" />
      <el-table-column label="账户明细编号-交易流水号" align="center" key="orderNo" prop="orderNo" v-if="columns[15].visible" />
      <!-- <el-table-column label="还款凭证" align="center" key="repaymentProof" prop="repaymentProof" v-if="columns[16].visible" >
        <template #default="{ row }">
          <el-image style="width: 20px; height: 20px" :src="row.repaymentProof" :previewSrcList="[row.repaymentProof]" :initial-index="1" fit="cover" hide-on-click-modal preview-teleported >
            <template #error> <span>--</span> </template>
          </el-image>
        </template>
      </el-table-column> -->
      <el-table-column
        label="处理状态"
        align="center"
        key="approveStart"
        prop="approveStart"
        :formatter="approveStartChange"
        v-if="columns[16].visible"
      />
      <el-table-column
        label="处理人"
        align="center"
        key="reviewer"
        prop="reviewer"
        v-if="columns[17].visible"
      />
      <el-table-column
        label="处理时间"
        align="center"
        key="approveTime"
        prop="approveTime"
        v-if="columns[18].visible"
      />
      <el-table-column
        label="审核状态"
        align="center"
        key="examineState"
        prop="examineState"
        v-if="columns[19].visible"
      >
        <template #default="scope">
          <el-popover
            placement="bottom"
            :width="550"
            :ref="`popover-${scope.$index}`"
            trigger="click"
          >
            <template #reference>
              <el-button @click="showPopover(scope.row)" type="text">{{
                scope.row.examineState
              }}</el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column width="200" property="approveTime" label="处理时间" />
              <el-table-column
                property="reviewer"
                label="处理人"
                :show-overflow-tooltip="true"
              />
              <el-table-column property="approveStartInfo" label="处理状态" />
              <el-table-column
                width="150"
                property="refuseReason"
                v-if="scope.row.examineState == '未通过'"
                label="原因"
              />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <!-- <el-button
            v-if="row.approveStart === null && checkPermi(['assets:caseApprove:notpass'])"
            type="primary"
            link
            @click="approveHandle(row)"
            :disabled="loading"
            >不通过</el-button
          > -->
          <!-- v-if="scope.row.approveStart === 2" -->
          <!-- <el-button
            v-if="
              row.approveStart === null && checkPermi(['assets:caseApprove:checkalter'])
            "
            type="primary"
            link
            :disabled="loading"
            @click="openCheckalter(row)"
            >修正</el-button
          >
          <el-button
            v-if="
              row.approveStart === null &&
              checkPermi(['assets:caseApprove:relationBelong'])
            "
            type="primary"
            link
            :disabled="loading"
            @click="openDrawer(row)"
            >关联未归属</el-button
          > -->
          <el-button
            v-if="
              row.repaymentType === '结清还款' &&
              row.examineStateCode == '3' &&
              !row.settleCertificateUrl &&
              checkPermi(['assets:caseApprove:Prove'])
            "
            type="primary"
            link
            :disabled="loading"
            @click="createSettleProve(row, 1)"
            >下发结清证明</el-button
          >
          <el-button
            v-if="row.settleCertificateUrl && checkPermi(['assets:caseApprove:download'])"
            type="primary"
            link
            :disabled="loading"
            @click="downSettleProve(row.settleCertificateUrl)"
            >下载结清证明</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="回款审核" v-model="open" width="600px" append-to-body :before-close="cancel" :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="68px">
        <el-form-item label="类型" prop="notPassType">
          <el-select v-model="form.notPassType" placeholder="请选择" style="width: 300px">
            <el-option
              v-for="item in notPassTypes"
              :key="item.code"
              :label="item.info"
              :value="item.code"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="审核原因" prop="reason">
          <el-input
            type="textarea"
            show-word-limit
            maxlength="300"
            v-model="form.reason"
            placeholder="请输入"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="submit"
            >确 定</el-button
          >
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="案件回款" v-model="checkalter.open" width="630px" append-to-body>
      <el-form
        :model="checkalter.form"
        :rules="checkalter.rules"
        ref="checkalterformRef"
        label-width="200px"
      >
        <el-form-item label="还款类型" prop="repaymentType">
          <el-radio-group v-model="checkalter.form.repaymentType">
            <el-radio label="结清还款">结清还款</el-radio>
            <el-radio label="部分还款">部分还款</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="还款渠道" prop="repaymentMode">
          <el-select
            v-model="checkalter.form.repaymentMode"
            @change="repaymentModeChoose"
            placeholder="请选择"
          >
            <el-option
              v-for="item in repayOptions"
              :key="item.code"
              :label="item.info"
              :value="item.info"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="mustfield.indexOf('对方户名') > -1"
          label="对方户名"
          prop="transferorName"
        >
          <el-input
            v-model="checkalter.form.transferorName"
            placeholder="请输入对方户名"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item
          v-if="mustfield.indexOf('对方开户机构') > -1"
          label="对方开户机构"
          prop="ycAccountAgency"
        >
          <el-input
            v-model="checkalter.form.ycAccountAgency"
            placeholder="请输入对方开户机构"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item
          v-if="mustfield.indexOf('对方账号') > -1"
          label="对方账号"
          prop="accountNumber"
        >
          <el-input
            v-model="checkalter.form.accountNumber"
            placeholder="请输入对方账号"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item
          v-if="mustfield.indexOf('支付宝账号') > -1"
          label="支付宝账号"
          prop="alipayAccoun"
        >
          <el-input
            v-model="checkalter.form.alipayAccoun"
            placeholder="请输入支付宝账号"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item
          v-if="mustfield.indexOf('账户明细编号-交易流水号') > -1"
          label="账户明细编号-交易流水号"
          prop="orderNo"
        >
          <el-input
            v-model="checkalter.form.orderNo"
            placeholder="请输入账户明细编号-交易流水号"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item
          v-if="mustfield.indexOf('贷方发生额/元(收入)') > -1"
          label="还款金额"
          prop="repaymentMoney"
        >
          <el-input
            v-inputMoney
            v-model="checkalter.form.repaymentMoney"
            placeholder="请输入还款金额"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item
          v-if="mustfield.indexOf('交易时间') > -1"
          label="交易时间"
          prop="repaymentDate"
        >
          <el-date-picker
            v-model="checkalter.form.repaymentDate"
            type="date"
            placeholder="请选择交易时间"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="checkalterSubmit"
            >下一步，关联未归属</el-button
          >
          <el-button @click="checkalterCancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 案件通过信息 -->
    <ToolTipBoxDialog
      ref="toolTipBoxDialogRef"
      align="right"
      confirmText="不通过"
      @submit="approveHandle"
      @cancel="listCancel"
    />

    <!-- 关联未归属 -->
    <billVue
      :data="checkalter.form"
      ref="billRef"
      @parentgetList="getList"
      v-model:checkalterOpen="checkalter.open"
    />
  </div>
</template>

<script setup>
import { ElLoading } from "element-plus";
import billVue from "./paymentpart/bill.vue";
import {
  repaymentList,
  repaymentListCount,
  repaymentNotPass,
  getNotPassType,
  getRepaymentOptions,
  getRegisterPayment,
  getRepaymentInfo,
  settleCertificate,
  getProce,
  relevanceDetermine,
} from "@/api/assets/caseApprove/payment";

import { checkPermi } from "@/utils/permission";
import { numFilter } from "@/utils/common";
import { nextTick, ref } from "vue";

const props = defineProps({
  total: {
    type: Number,
    default: 0,
  },
});
const emit = defineEmits();
const { proxy } = getCurrentInstance();
const queryParams = ref({});
const gridData = ref([]);
const single = ref(true);
const showSearch = inject("showSearch");
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const allQuery = ref(false);
const ids = ref([]);
const selectedArr = ref([]);
const statistics = ref({
  caseNum: 0,
  payMoney: 0,
});
const settleState = ref("全部");
const activeTab = ref("0");

const caseList = ref([]);
const loading = ref(false);
const total = ref(0);

/**
 * 回款审核
 * */
const open = ref(false);
const subloading = ref(false);
const notPassTypes = ref([]);
const data = reactive({
  form: {},
  rules: {
    notPassType: [{ required: true, message: proxy.pleaseSelect('类型'), trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

/**
 * 核销
 */
const checkalter = ref({
  open: false,
  form: {
    repaymentType: undefined,
    repaymentMode: undefined,
    transferorName: undefined,
    accountNumber: undefined,
    alipayAccoun: undefined,
    orderNo: undefined,
    repaymentMoney: undefined,
    repaymentDate: undefined,
    ycAccountAgency: undefined,
  },
  rules: {
    repaymentType: [{ required: true, message: proxy.pleaseSelect('还款类型'), trigger: "blur" }],
    repaymentMode: [{ required: true, message: proxy.pleaseSelect('还款渠道'), trigger: "change" }],
    transferorName: [{ required: true, message:proxy.pleaseInput('对方户名'), trigger: "blur" }],
    accountNumber: [{ required: true, message: proxy.pleaseInput('对方账号'), trigger: "blur" }],
    ycAccountAgency: [
      { required: true, message: proxy.pleaseInput('对方开户机构'), trigger: "blur" },
    ],
    alipayAccoun: [{ required: true, message: proxy.pleaseInput('支付宝账号'), trigger: "blur" }],
    orderNo: [
      { required: true, message: proxy.pleaseInput('账户明细编号-交易流水'), trigger: "blur" },
    ],
    repaymentMoney: [
      { required: true, message: proxy.pleaseInput('贷方发生额/元(收入)'), trigger: "blur" },
      {
        pattern: /(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/,
        message: proxy.pleaseInput('正确的格式,可保留两位⼩数'),
      },
    ],
    repaymentDate: [{ required: true, message: proxy.pleaseSelect('交易时间'), trigger: "change" }],
  },
});
const repayOptions = ref([]);
const mustfield = ref([]); //还款渠道的必填字段
const subFields = {
  //所有有可能提交的字段
  对方户名: "transferorName",
  对方账号: "accountNumber",
  "账户明细编号-交易流水": "orderNo",
  "贷方发生额/元(收入)": "repaymentMoney",
  交易时间: "repaymentDate",
  对方开户机构: "ycAccountAgency",
};

//列显示/隐藏
const columns = ref([
  { key: 0, label: `案件ID`, visible: true },
  { key: 1, label: `转让方`, visible: true },
  { key: 2, label: `产品类型`, visible: true },
  { key: 3, label: `姓名`, visible: true },
  { key: 4, label: `证件号码`, visible: true },
  { key: 5, label: `债权总金额`, visible: true },
  { key: 6, label: `申请人`, visible: true },
  { key: 7, label: `申请时间`, visible: true },
  { key: 8, label: `还款金额`, visible: true },
  { key: 9, label: `还款渠道`, visible: true },
  { key: 10, label: `还款类型`, visible: true },
  { key: 11, label: `交易时间`, visible: true },
  { key: 12, label: `对方户名`, visible: true },
  { key: 13, label: `对方账号`, visible: true },
  { key: 14, label: `对方开户机构`, visible: true },
  { key: 15, label: `账户明细编号-交易流水号`, visible: true },
  { key: 16, label: `处理状态`, visible: true },
  { key: 17, label: `处理人`, visible: true },
  { key: 18, label: `处理时间`, visible: true },
  { key: 19, label: `审核状态`, visible: true },
  { key: 20, label: `证件类型`, visible: true },
  { key: 21, label: `资产包名称`, visible: true },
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
    allQuery.value = true;
  } else {
    allQuery.value = false;
  }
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

//不通过取消
function listCancel(){
  getList(queryParams.value)
}

//清除查询
function resetIds(){
  ids.value = [];
  selectedArr.value = []
}

//处理状态 0-通过，1-不通过,null=待处理
function approveStartChange(row) {
  if (row.approveStart === null) {
    return "待处理";
  }
  if (row.approveSort == 999) {
    return "系统通过";
  }
  return ["已同意", "未同意"][row.approveStart];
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
  if (allQuery.value) {
    return false;
  } else {
    return true;
  }
}

//还款类型查询
function settleStateChange(val) {
  nextTick(() => {
    getList(queryParams.value);
  });
}

//导出
function download() {
  let req = {};
  if (checkedType.value[0] == "本页选中" || checkedType.value.length === 0) {
    //本页选中
    req.ids = ids.value;
  } else {
    //搜索结果全选
    req.queryParam = JSON.parse(JSON.stringify(queryParams.value));
    req.queryParam.pageNum = undefined;
    req.queryParam.pageSize = undefined;
    req.queryParam.allQuery = true;
  }
  proxy.downloadforjson("caseManage/approve/exportRepayment", req, `回款数据.xlsx`);
}

//获取列表
function getList(query) {
  query && (queryParams.value = JSON.parse(JSON.stringify(query)));
  queryParams.value.approveState =
    activeTab.value == "全部" ? undefined : activeTab.value;
  queryParams.value.repaymentType =
    settleState.value == "全部" ? undefined : settleState.value;
  loading.value = true;
  repaymentList(queryParams.value)
    .then((res) => {
      caseList.value = res.rows;
      // getListCount()
      emit("update:total", res.total);
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}

//获取案件详情
async function getListCount() {
  let req = JSON.parse(JSON.stringify(queryParams.value));
  req.allQuery = allQuery.value;
  if (!allQuery.value) {
    console.log(ids.value)
    req.ids = ids.value;
  }
  delete req.pageNum;
  delete req.pageSize;
  return new Promise((reslove, reject) => {
    repaymentListCount(req)
      .then((res) => {
        statistics.value.payMoney = res.data;
        reslove(true);
      })
      .catch(() => {
        statistics.value.payMoney = 0;
        reject();
      });
  });
}

//tab
function tabChange() {
  selectedArr.value = [];
  ids.value = [];
  nextTick(() => {
    getList(queryParams.value);
  });
}

//下发结清证明
function createSettleProve(row, type) {
  let LoadingInstance = ElLoading.service({
    text: "下发结清证明中...",
    background: "rgba(0, 0, 0, 0.7)",
  });
  try {
    let query = {
      queryParam: {},
    };
    let hint_text = "";
    query.queryParam.allQuery = allQuery.value;
    if (type) {
      //列表操作栏
      query.ids = [row.id];
      query.queryParam.allQuery = false;
      hint_text = "是否确认为该案件生成结清证明!";
    } else {
      hint_text = "是否确认为选中案件生成结清证明!";
      if (checkedType.value.length === 0 || checkedType.value[0] == "本页选中") {
        query.ids = ids.value;
      } else {
        let obj = JSON.parse(JSON.stringify(queryParams.value));
        obj.pageNum = undefined;
        obj.pageSize = undefined;
        Object.assign(query.queryParam, obj);
      }
    }
    proxy.$modal
      .confirm(`${hint_text}`)
      .then(() => {
        return settleCertificate(query);
      })
      .then((res) => {
        console.log(res);
        getList();
        proxy.$modal.msgSuccess(res.msg);
      })
      .finally(() => {
        LoadingInstance.close();
      });
  } catch (error) {
    console.log(error);
    LoadingInstance.close();
  }

  // proxy.downloadforjson(
  //   "caseManage/approve/repayment/settleCertificate",
  //   query,
  //   `结清证明.zip`
  // );
}

//下载结清证明
function downSettleProve(url) {
  window.open(url);
}

//不通过
async function approveHandle(row) {
  console.log(row)
  reset();
  getNotPassType()
    .then((res) => {
      notPassTypes.value = res.data;
    })
    .catch(() => {
      return false;
    });
  if (row.id) {
    //单个
    form.value.ids = [row.id];
  } else {
    //批量
    if (selectedArr.value.length === 0) {
      proxy.$modal.msgWarning("请选择案件后再进行操作～");
      loading.value = false
      return false;
    }
    if (checkedType.value[0] == "本页选中" || checkedType.value.length === 0) {
      //本页选中
      form.value.ids = ids.value;
      form.value.queryParam = {
        allQuery: false,
      };
    } else {
      //搜索结果全选
      form.value.ids = undefined;
      form.value.queryParam = JSON.parse(JSON.stringify(queryParams.value));
      form.value.queryParam.allQuery = allQuery.value;
    }
  }
  open.value = true;
}

//重置不通过表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    notPassType: undefined,
    reason: undefined,
  };
}

//取消
function cancel() {
  if(subloading.value) return false;
  reset();
  loading.value = false;
  open.value = false;
}

//提交不通过
function submit() {
  subloading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      repaymentNotPass(form.value)
        .then((res) => {
          subloading.value = false;
          proxy.$modal.msgSuccess("操作成功！");
          getList(queryParams.value);
          cancel();
        })
        .catch(() => {
          subloading.value = false;
        });
    } else {
      subloading.value = false;
    }
  });
}

//获取核销必填字段
function getMustFields() {
  let val = checkalter.value.form.repaymentMode;
  let id = null;
  for (let i = 0; i < repayOptions.value.length; i++) {
    const item = repayOptions.value[i];
    if (item.info == val) {
      id = item.code;
      break;
    }
  }
  getRegisterPayment(id).then((res) => {
    mustfield.value = res.data;
  });
}

//修正
function openCheckalter(row) {
  checkalterReset(); //重置表单

  //获取回款记录信息
  getRepaymentInfo(row.id).then((res) => {
    let { data } = res;
    for (const key in checkalter.value.form) {
      if (data[key]) {
        checkalter.value.form[key] = data[key];
      }
    }
    checkalter.value.form.id = data.id;
    // if (data.accountNumber && data.accountNumber != "") {
    //   checkalter.value.form.accountNumberFront = data.accountNumber.slice(0, 4);
    //   checkalter.value.form.accountNumberBehind = data.accountNumber.slice(-4);
    // }
    checkalter.value.open = true;
    //获取还款渠道下拉
    getRepaymentOptions().then((res) => {
      repayOptions.value = res.data;
      getMustFields();
    });
  });
}

//还款渠道选择
function repaymentModeChoose() {
  if (repayOptions.value.length === 0) {
    return;
  }
  getMustFields();
}

//下一步，关联未归属
function checkalterSubmit() {
  proxy.$refs["checkalterformRef"].validate((valid) => {
    if (valid) {
      for (const key in subFields) {
        //清空其他不需要提交的字段
        if (mustfield.value.indexOf(key) === -1) {
          const form_key = subFields[key]; //form表单字段
          // if (key == "银行卡号") {
          //   checkalter.value.form[form_key[0]] = undefined;
          //   checkalter.value.form[form_key[1]] = undefined;
          // } else {
          //   checkalter.value.form[form_key] = undefined;
          // }
        }
      }
      checkalter.value.open = false;
      let req = JSON.parse(JSON.stringify(checkalter.value.form))
      openDrawer(req)
      // proxy.$refs["billRef"].openDrawer();
    }
  });
}

//取消核销
function checkalterCancel() {
  checkalterReset();
  checkalter.value.open = false;
}

//重置核销表单
function checkalterReset() {
  proxy.resetForm("checkalterformRef");
  checkalter.value.form = {
    repaymentType: undefined,
    repaymentMode: undefined,
    transferorName: undefined,
    accountNumber: undefined,
    alipayAccoun: undefined,
    orderNo: undefined,
    repaymentMoney: undefined,
    repaymentDate: undefined,
    ycAccountAgency: undefined,
  };
}

//打开关联未归属
function openDrawer(row) {
  //判断回款是否过期
  let req = {
    id: row.id,
  };
  loading.value = true;
  relevanceDetermine(req).then((res) => {
    if (res.data?.state == 0) {
      //获取通过信息
      checkalterReset(); //重置表单
      checkalter.value.form.id = row.id;
      //获取回款记录信息
      getRepaymentInfo(row.id).then((res) => {
        let { data } = res;
        checkalter.value.form = data;
        let formData = JSON.parse(JSON.stringify(row))
        Object.keys(formData).forEach((key) =>{
          res.data[key] = formData[key];
        })
        checkalter.value.form = res.data;
        // for (const key in checkalter.value.form) {
        //   if (data[key]) {
        //     checkalter.value.form[key] = data[key];
        //   }
        // }
        //获取还款渠道下拉
        // getRepaymentOptions().then((res) => {
        //   repayOptions.value = res.data;
        //   await repaymentModeChoose();
        // });
        //checkalter.value.form.id = data.id;
        if (data.accountNumber && data.accountNumber != "") {
          checkalter.value.form.accountNumberFront = data.accountNumber.slice(0, 4);
          checkalter.value.form.accountNumberBehind = data.accountNumber.slice(-4);
        }

        // for (const key in subFields) {
        //   //清空其他不需要提交的字段
        //   if (mustfield.value.indexOf(key) === -1) {
        //     const form_key = subFields[key]; //form表单字段
        //     if (key == "银行卡号") {
        //       checkalter.value.form[form_key[0]] = undefined;
        //       checkalter.value.form[form_key[1]] = undefined;
        //     } else {
        //       checkalter.value.form[form_key] = undefined;
        //     }
        //   }
        // }
        proxy.$refs["billRef"].openDrawer();
        loading.value = false;
      });
    } else {
      proxy.$refs["toolTipBoxDialogRef"].opendialog({
        tipMsg:
          "催员在申请回款时，资管业务人员审批未及时，退案后再审批，将会出现回款数据出现异常，请点击不通过进行处理",
        params: row,
      });
    }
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

watch(caseList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (allQuery.value) {
      // allQuery.value = false;
      nextTick(() => {
        selectTable()
          .then((res) => {})
          .finally(() => {
            allQuery.value = true;
          });
      });
    } else {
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
  nextTick(async () => {
    // if (!newval[1][0]) {
    //   statistics.value = {
    //     caseNum: 0,
    //     payMoney: 0
    //   };
    //   return;
    // }
    let type = newval[1][0] || checkedType.value[0];
    let select = newval[0];
    let pageIds = select.map((item) => item.id).filter((item) => item);
    //添加选择的数据
    let caseTableIds = caseList.value.map((item) => item.id);
    ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
    if (type === "搜索结果全选") {
      statistics.value.caseNum = props.total;
      getListCount();
    } else if (type === "本页选中" && ids.value?.length > 0) {
      statistics.value.caseNum = ids.value?.length;
      await getListCount();
    } else {
      setTimeout(() => {
        if (ids.value?.length > 0) {
          statistics.value.caseNum = ids.value?.length;
          getListCount();
        } else {
          nextTick(() => {
            statistics.value = {
              caseNum: 0,
              payMoney: 0,
            };
          });
        }
      });
    }
  });
});

defineExpose({
  getList,
  resetIds
});
</script>

<style scoped>
.handle-div {
  position: relative;
  display: flex;
  height: 30px;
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

.top-right-btn {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}
</style>
