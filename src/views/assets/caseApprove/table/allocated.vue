<template>
  <div class="mt20">
    <el-form
      :model="queryParams"
      ref="queryRef"
      inline
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"
      label-width="96px"
    >
      <el-form-item
        label="委案日期"
        style="width: 336px"
      >
        <el-date-picker
          v-model="queryParams.entrustingCaseDate"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item
        label="委案批次号"
        prop="entrustingBatchNum"
      >
        <el-select
          v-model="queryParams.entrustingBatchNum"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请输入或选择委案批次号"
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
      <el-form-item
        label="机构名称"
        prop="outsourcingTeamId"
      >
        <el-select
          v-model="queryParams.outsourcingTeamId"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择机构名称"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 240px"
        >
          <el-option-group
            v-for="group in teamOption"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="item in group.children"
              :key="item.label"
              :label="item.label"
              :value="item.id"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item
        label="委托总金额"
        style="width: 336px"
      >
        <el-row>
          <el-col :span="11">
            <el-input
              v-model="queryParams.totalAmount1"
              clearable
            />
          </el-col>
          <el-col
            :span="2"
            class="text-center"
          >
            <span>-</span>
          </el-col>
          <el-col :span="11">
            <el-input
              v-model="queryParams.totalAmount2"
              clearable
            />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item
        label="审批状态"
        prop="examineState"
      >
        <el-select
          v-model="queryParams.examineState"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请输入或选择审核状态"
          clearable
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
      <el-form-item
        label="案件量"
        style="width: 336px"
      >
        <el-row>
          <el-col :span="11">
            <el-input
              v-model="queryParams.caseQuantity1"
              onkeyup="value=value.replace(/[^\d]/g, '')"
              oninput="value=value.replace(/[^\d]/g, '')"
              clearable
            />
          </el-col>
          <el-col
            :span="2"
            class="text-center"
          >
            <span>-</span>
          </el-col>
          <el-col :span="11">
            <el-input
              v-model="queryParams.caseQuantity2"
              onkeyup="value=value.replace(/[^\d]/g, '')"
              oninput="value=value.replace(/[^\d]/g, '')"
              clearable
            />
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
    <div class="query-butn text-center">
      <el-button
        :loading="loading"
        type="primary"
        icon="Search"
        @click="antiShake(handleQuery)"
      >搜索</el-button>
      <el-button
        :loading="loading"
        icon="Refresh"
        @click="antiShake(resetQuery)"
      >重置</el-button>
    </div>
    <div class="operation-area">
      <div class="left">
        <el-button
          v-if="checkPermi(['assets:caseApprove:allocatPass']) && activeTab == '2'"
          type="success"
          plain
          :loading="loading"
          :disabled="selectedArr.length == 0"
          @click="handle(1)"
        >通过</el-button>
        <el-button
          v-if="checkPermi(['assets:caseApprove:allocatNotPass']) && activeTab == '2'"
          type="warning"
          plain
          :loading="loading"
          :disabled="selectedArr.length == 0"
          @click="handle(0)"
        >不通过</el-button>
        <el-button
          v-if="checkPermi(['assets:caseApprove:downloadDetailsBatch'])"
          type="primary"
          :loading="loading"
          :disabled="selectedArr.length == 0"
          @click="downloadDetails()"
        >批量下载案件明细</el-button>
      </div>
      <div class="right">
        <el-button
          icon="Download"
          :disabled="selectedArr.length == 0"
          @click="handleDownload"
        >导出</el-button>
      </div>
    </div>

    <div class="mb8 opt-area">
      <selectedAll
        :selectedArr="selectedArr"
        :dataList="caseList"
        v-model:allQuery="queryParams.allQuery"
      />
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      />
    </div>

    <el-tabs
      class="mb8"
      v-model="activeTab"
      @tab-click="tabChange"
    >
      <el-tab-pane
        label="待处理"
        name="2"
      />
      <el-tab-pane
        label="已同意"
        name="0"
      />
      <el-tab-pane
        label="未同意"
        name="1"
      />
      <el-tab-pane
        label="已退案关闭"
        name="4"
      />
      <el-tab-pane
        label="全部"
        name="全部"
      />
    </el-tabs>

    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      :data="caseList"
      @selection-change="handleSelectionChange"
      @sort-change="sortChange"
    >
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="30px"
        align="right"
      />
      <el-table-column
        label="ID"
        align="center"
        key="id"
        prop="id"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="分案模式"
        align="center"
        key="allocationWay"
        prop="allocationWay"
        :formatter="allocationWayFor"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="委案批次号"
        align="center"
        key="entrustingBatchNum"
        prop="entrustingBatchNum"
        width="180"
        v-if="columns[2].visible"
      >
        <template #default="{ row }">
          <el-button
            type="text"
            v-loading="loading"
            @click="toEntrustingBatchNum(row)"
          >
            {{ row.entrustingBatchNum }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column
        label="分配案件量"
        align="center"
        key="caseQuantity"
        prop="caseQuantity"
        width="130"
        sortable="caseQuantity"
        v-if="columns[3].visible"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.caseQuantity || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="共债案件户数"
        align="center"
        key="totalJointDebNum"
        prop="totalJointDebNum"
        width="110"
        v-if="columns[4].visible"
      >
        <template #default="{ row }">
          <span>{{
            row.totalJointDebNum == null
              ? "--"
              : proxy.formatAmountWithComma(row.totalJointDebNum)
          }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="委托总金额"
        align="center"
        key="totalAmount"
        prop="totalAmount"
        width="130"
        sortable="totalAmount"
        v-if="columns[5].visible"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.totalAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回款目标"
        align="center"
        key="targetBackMoney"
        prop="targetBackMoney"
        width="90"
        :formatter="(row) =>
        row.targetBackMoney ? `${setNumberToFixedThree(row.targetBackMoney)}%` : '--'
        "
        v-if="columns[6].visible"
      />
      <el-table-column
        label="回款目标金额"
        align="center"
        key="targetBackNum"
        prop="targetBackNum"
        width="110"
        :formatter="(row) =>
        row.targetBackNum ? `${setNumberToFixedThree(row.targetBackNum)}` : '--'
        "
        v-if="columns[7].visible"
      />
      <el-table-column
        label="机构类别"
        align="center"
        key="category"
        prop="category"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="机构名称"
        align="center"
        key="cname"
        prop="cname"
        v-if="columns[9].visible"
      />
      <el-table-column
        label="操作人"
        align="center"
        key="applicant"
        prop="applicant"
        v-if="columns[10].visible"
      />
      <el-table-column
        label="申请时间"
        align="center"
        key="applyDate"
        prop="applyDate"
        width="100"
        v-if="columns[11].visible"
      />
      <el-table-column
        label="退案时间"
        align="center"
        key="returnCaseDate"
        prop="returnCaseDate"
        width="100"
        v-if="columns[12].visible"
      />
      <el-table-column
        label="委案时间"
        align="center"
        key="entrustingCaseDate"
        prop="entrustingCaseDate"
        width="100"
        v-if="columns[13].visible"
      />
      <el-table-column
        label="处理时间"
        align="center"
        key="approveTime"
        prop="approveTime"
        width="100"
        v-if="columns[14].visible"
      />
      <el-table-column
        label="处理状态"
        align="center"
        key="approveStart"
        prop="approveStart"
        :formatter="(row) => approveStatusEnum[row.approveStart]"
        v-if="columns[15].visible"
      />
      <el-table-column
        label="审核状态"
        align="center"
        width="120px"
        key="examineState"
        prop="examineState"
        v-if="columns[16].visible"
      >
        <template #default="{ row, $index }">
          <el-popover
            placement="bottom"
            :width="550"
            :ref="`popover-${$index}`"
            trigger="click"
          >
            <template #reference>
              <el-button
                @click="showPopover(row)"
                type="text"
              >{{
                row.examineState
              }}</el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column
                width="200"
                property="approveTime"
                label="处理时间"
              />
              <el-table-column
                property="userName"
                label="处理人"
                show-overflow-tooltip
              />
              <el-table-column
                property="approveStart"
                label="处理状态"
                :formatter="row => approveStateEnum[row.approveStart] || '--'"
              />
              <el-table-column
                width="150"
                property="refuseReason"
                label="原因"
                v-if="['未通过', '已退案关闭'].includes(row.examineState)"
              />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        label="分案结果"
        align="center"
        key="allocationUpshot"
        prop="allocationUpshot"
        min-width="90"
        v-if="columns[17].visible"
      >
        <template #default="{ row }">
          <el-tooltip
            v-if="row.allocationUpshot == 1 || row.allocationUpshot == 2"
            effect="dark"
            content="点击下载失败数据及原因"
            placement="top-start"
          >
            <el-button
              type="primary"
              link
              @click="downFail(row.failFileUrl)"
            >
              {{ allocationUpshotFor(row.allocationUpshot) }}
            </el-button>
          </el-tooltip>
          <span v-else>
            {{ allocationUpshotFor(row.allocationUpshot) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        fixed="right"
        width="220px"
      >
        <template #default="{ row }">
          <div v-if="row.examineState != '已退案关闭'">
            <el-button
              :loading="loading"
              type="primary"
              @click="handle(1, row)"
              link
              :disabled="loading || row.authority == 0"
              v-if="
                row.approveStart == null &&
                checkPermi(['assets:caseApprove:allocatPass']) &&
                row.allocationUpshot !== 1
              "
            >通过</el-button>
            <el-button
              :loading="loading"
              type="primary"
              @click="handle(0, row)"
              link
              :disabled="loading || row.authority == 0"
              v-if="
                row.approveStart == null &&
                checkPermi(['assets:caseApprove:allocatNotPass']) &&
                row.allocationUpshot !== 1
              "
            >不通过</el-button>
            <el-button
              :loading="loading"
              :disabled="loading"
              @click="downloadDetails(row)"
              type="primary"
              link
              v-if="
              row.allocationUpshot != 1 &&
              checkPermi(['assets:caseApprove:downloadDetails'])
            "
            >下载明细</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 审核不通过 -->
    <el-dialog
      title="审核不通过"
      v-model="open"
      width="600px"
      :before-close="cancel"
      append-to-body
    >
      <el-form
        :model="form"
        ref="formRef"
      >
        <el-form-item
          label="审核原因"
          prop="reason"
        >
          <el-input
            v-model="form.reason"
            type="textarea"
            placeholder="请输入"
            show-word-limit
            maxlength="300"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            :loading="subloading"
            @click="notPass"
          >确定审核</el-button>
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
import { getTeamTree } from "@/api/team/team";
import { setNumberToFixed, setNumberToFixedThree } from "@/utils/common.js";
import { checkPermi } from "@/utils/permission";
import { approveStatusEnum, approveStateEnum } from "@/utils/enum";
import { getProceIndex } from "@/api/assets/caseApprove";
import { } from "../../../../utils/enum";
const props = defineProps({
  code: { type: [String, Number] },
});
const router = useRouter();
const route = useRoute();
const { proxy } = getCurrentInstance();
const rangFields = ["entrustingCaseDate"]; //范围字段

const showSearch = ref(false);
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

const teamOption = ref([]);
const activeTab = ref("2");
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
function getList () {
  loading.value = true;
  queryParams.value.approveState =
    activeTab.value == "全部" ? undefined : activeTab.value;
  const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
  if (reqForm.entrustingBatchNum && reqForm.entrustingBatchNum.length > 0) {
    reqForm.entrustingBatchNum = String(reqForm.entrustingBatchNum);
  }
  if (reqForm.examineState && reqForm.examineState.length > 0) {
    reqForm.examineState = String(reqForm.examineState);
  }
  if (reqForm.outsourcingTeamId) {
    reqForm.outsourcingTeamId = reqForm.outsourcingTeamId.map((item) => item.split(":")[1]);
    reqForm.outsourcingTeamId = String(reqForm.outsourcingTeamId);
  }
  allocatedList(reqForm).then((res) => {
    caseList.value = res.rows;
    total.value = res.total;
  }).finally(() => {
    selectedArr.value = [];
    loading.value = false;
  });
}
getList();

// 跳转委案详情
function toEntrustingBatchNum (row) {
  const path = `/assets/caseManage-details/batchNumDetails`;
  const query = { entrustingBatchNum: row.entrustingBatchNum, path: route.path };
  router.push({ path, query });
}

// 导出
function handleDownload () {
  let req = { ids: selectedArr.value.map((item) => item.id) };
  if (queryParams.value.allQuery) {
    req = { queryParam: { allQuery: false } };
    req.queryParam = JSON.parse(
      JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields))
    );
    if (
      req.queryParam.entrustingBatchNum &&
      req.queryParam.entrustingBatchNum.length > 0
    ) {
      req.queryParam.entrustingBatchNum = String(req.queryParam.entrustingBatchNum);
    }
    if (req.queryParam.examineState && req.queryParam.examineState.length > 0) {
      req.queryParam.examineState = String(req.queryParam.examineState);
    }
  }
  proxy.downloadforjson(
    "/caseManage/approve/allocated/exportAllocated",
    req,
    `委案审批列表_${+new Date()}.xlsx`
  );
}

//获取批次号
function BatchList (val) {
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
function ExamineStates (val) {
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
function sortChange ({ prop, order }) {
  const orderByObj = { caseQuantity: 1, totalAmount: 2 };
  queryParams.value.orderBy = orderByObj[prop];
  queryParams.value.sortOrder = proxy.orderEnum[order];
  getList();
}
//tab
function tabChange (val) {
  selectedArr.value = [];
  nextTick(() => {
    handleQuery();
  });
}

//气泡框展示
function showPopover (row) {
  let req = { applyId: row.id, code: props.code };
  getProceIndex(req).then((res) => {
    gridData.value = res.data;
  })
}

//搜索
function handleQuery () {
  selectedArr.value = [];
  queryParams.value.pageNum = 1;
  getList();
}
//重置
function resetQuery () {
  const allQuery = queryParams.value.allQuery;
  proxy.resetForm("queryRef");
  queryParams.value = {
    allQuery,
    pageNum: 1,
    pageSize: 10,
    entrustingCaseDate: [],
    entrustingBatchNum: undefined,
    cname: undefined,
    totalAmount1: undefined,
    totalAmount2: undefined,
    caseQuantity1: undefined,
    caseQuantity2: undefined,
  };
  selectedArr.value = [];
  handleQuery();
}

// 下载明细
function downloadDetails (row) {
  const downloadIds = row ? [row.id] : selectedArr.value.map((item) => item.id);
  let req = { ids: downloadIds };
  if (queryParams.value.allQuery) {
    req = { allQuery: false };
    req = JSON.parse(
      JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields))
    );
    req.entrustingBatchNum = req.entrustingBatchNum.length > 0 ? req.entrustingBatchNum.join(",") : undefined;
    req.examineState = req.examineState.length > 0 ? req.examineState.join(",") : undefined;
    if (req.outsourcingTeamId) {
      req.outsourcingTeamId = req.outsourcingTeamId.map(
        (item) => item.split(":")[1]
      );
      req.outsourcingTeamId = String(req.outsourcingTeamId);
    }
  }
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  proxy
    .downloadforjson(
      "/caseManage/approve/exportCaseDetails",
      req,
      `明细_${year}-${month}-${day}.xlsx`
    )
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
function handle (type, row) {
  if (!loading.value) {
    let req = { queryParam: { allQuery: false } };
    if (row) {
      //操作栏
      req.ids = [row.id];
    } else {
      if (!queryParams.value.allQuery) {
        req.ids = selectedArr.value.map((item) => item.id);
      } else {
        req.queryParam = JSON.parse(JSON.stringify(queryParams.value));
        req.queryParam.pageNum = undefined;
        req.queryParam.pageSize = undefined;
        req.queryParam.entrustingBatchNum = queryParams.value.entrustingBatchNum.length
          ? String(queryParams.value.entrustingBatchNum)
          : undefined;
        req.queryParam.examineState = queryParams.value.examineState.length
          ? String(queryParams.value.examineState)
          : undefined;
        if (req.queryParam.outsourcingTeamId) {
          req.queryParam.outsourcingTeamId = req.queryParam.outsourcingTeamId.map(
            (item) => item.split(":")[1]
          );
          req.queryParam.outsourcingTeamId = String(req.queryParam.outsourcingTeamId);
        }
        req.queryParam = proxy.addFieldsRange(req.queryParam, rangFields);
      }
    }
    if (type) {
      //通过
      proxy.$modal.confirm("此操作将通过选中的申请, 是否继续?").then(() => {
        return allocatedPass(req);
      }).then(() => {
        getList();
        proxy.$modal.msgSuccess("操作成功！");
      })
    } else {
      reset();
      Object.assign(form.value, req);
      open.value = true;
    }
  }
}
// 获取机构
getTeamTree().then((res) => {
  teamOption.value = res.data;
});

//提交审核不通过
function notPass () {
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
function reset () {
  proxy.resetForm("formRef");
  form.value = {
    reason: undefined,
  };
}

//取消审核不通过
function cancel () {
  if (subloading.value) return false;
  reset();
  open.value = false;
}

//选择列表
function handleSelectionChange (selection) {
  selectedArr.value = selection;
}

//表格行能否选择
function checkSelectable () {
  return !queryParams.value.allQuery;
}

//分案模式 0-快速分案，1-规则分案，2-共债分案，3-模板分案
function allocationWayFor (row) {
  return ["快速分案", "规则分案", "共债分案", "模板分案"][row.allocationWay];
}

//分案结果 0-成功，1-失败，2-部分成功
function allocationUpshotFor (status) {
  return ["成功", "失败", "部分成功"][status];
}

//下载失败结果
function downFail (url) {
  if (!url || url == "") {
    proxy.$modal.msgWarning("暂无资料下载，请联系管理员～");
    return false;
  }
  window.open(url);
}
</script>
<style lang="scss">
.opt-area {
  position: relative;

  .top-right-btn {
    top: 0;
  }
}
</style>
<style lang="scss" scoped>
:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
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

.operation-area {
  display: flex;
  margin-bottom: 10px;

  div {
    flex: 1;
  }

  .right {
    text-align: right;
  }
}
</style>
