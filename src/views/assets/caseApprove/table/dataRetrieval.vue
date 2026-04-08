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
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入案件ID，多个用英文逗号分隔"
          clearable
          style="width: 320px"
          @blur="handleCaseIdInput"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="借款人" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入借款人"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input
          v-model="queryParams.clientIdcard"
          placeholder="请输入证件号码"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingCaseBatchNum">
        <el-select
          v-model="queryParams.entrustingCaseBatchNum"
          placeholder="请输入或选择批次号"
          clearable
          filterable
          :reserve-keyword="false"
          @visible-change="BatchList"
          :loading="selectLoading"
          style="width: 320px"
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
          style="width: 320px"
        >
          <el-option
            v-for="item in backList"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="申请人" prop="registrar">
        <el-input
          v-model="queryParams.registrar"
          placeholder="请输入申请人"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="机构名称" prop="cnameArr">
        <el-select
          v-model="outsourcingTeamNameList"
          placeholder="请选择机构名称"
          @focus="getTeamOptions"
          clearable
          multiple
          collapse-tags
          collapse-tags-tooltip
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option-group
            v-for="group in teamOptions"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="item in group.children"
              :key="item.id"
              :label="item.label"
              :value="item.label"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="处理时间" prop="approveTime">
        <el-date-picker
          v-model="queryParams.approveTime"
          value-format="YYYY-MM-DD"
          style="width: 320px"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="申请时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          style="width: 320px"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="匹配结果" prop="matchingResults">
        <el-select
          v-model="matchingResultsStr"
          placeholder="请输入或匹配结果"
          clearable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in resultOptions"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="能否下载" prop="canDownload">
        <el-select
          v-model="canDownloadStr"
          placeholder="请选择能否下载"
          clearable
          :reserve-keyword="false"
          :loading="selectLoading"
          style="width: 320px"
        >
          <el-option
            v-for="item in downloadList"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="审批状态" prop="examineState">
        <el-select
          v-model="examineStateStr"
          placeholder="请输入或选择审核状态"
          clearable
          @visible-change="ExamineStates"
          :loading="selectLoading"
          style="width: 320px"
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
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >搜索</el-button
      >
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="handle-div" v-if="activeTab != 8">
      <div class="left">
        <el-button
          type="warning"
          v-if="checkPermi(['assets:caseApprove:dataNotPass'])"
          plain
          :disabled="single || loading"
          @click="handle(0)"
          >不通过</el-button
        >
      </div>
      <div class="right">
        <el-button
          :disabled="single || loading"
          icon="Download"
          v-if="checkPermi(['assets:caseApprove:dataDownload'])"
          @click="handleDownload()"
          >导出</el-button
        >
      </div>
    </div>

    <el-row class="mb8">
      <el-checkbox-group
        v-model="checkedType"
        @change="checkedTypeChange"
        :disabled="caseList?.length === 0"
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
        <span class="text-danger">{{
          proxy.formatAmountWithComma(statistics.caseNum || 0)
        }}</span>
      </div>

      <right-toolbar :columns="columns" @queryTable="getList" v-model:showSearch="showSearch" :tabTitle="tabTitle"></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="待处理" name="2" />
      <el-tab-pane label="已同意" name="0" />
      <el-tab-pane label="未同意" name="1" />
      <el-tab-pane label="已退案关闭" name="4" />
      <el-tab-pane label="其他审批数据" name="8" v-if="isAdmin" />
      <el-tab-pane label="全部" name="全部" />
    </el-tabs>

    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      :data="caseList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="30px"
        align="right"
      />
      <el-table-column
        label="案件ID"
        align="left"
        key="caseId"
        prop="caseId"
        v-if="columns[0].visible"
      >
        <template #default="{ row }">
          <el-button
            type="text"
            v-if="row.button == 0"
            @click="toDetails(row)"
            >{{ row.caseId }}</el-button
          >
          <span v-else>{{ row.caseId }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="借款人"
        align="center"
        key="clientName"
        prop="clientName"
        show-overflow-tooltip
        v-if="columns[1].visible"
      />
      <el-table-column
        label="证件号码"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        width="170"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="匹配结果（数量）"
        align="center"
        key="matchingResults"
        prop="matchingResults"
        :width="100"
        v-if="columns[3].visible"
      >
        <template #default="{ row }">
          <span v-if="row.matchingResults">
            {{ matchingResultsFor(row?.matchingResults)
            }}{{ row.quantity == null ? "" : `(${row.quantity})` }}</span
          >
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column
        label="能否下载（数量）"
        align="center"
        key="canDownload"
        prop="canDownload"
        width="100"
        v-if="columns[4].visible"
      >
        <template #default="{ row, $index }">
          <el-popover
            placement="top"
            :width="550"
            :ref="`popover-${$index}`"
            trigger="click"
          >
            <template #reference>
              <el-button type="primary" link v-if="row.canDownload == 1"
                >是（{{ row.quantity }}）</el-button
              >
              <el-button type="primary" link v-if="row.canDownload == 2"
                >否{{
                  row.quantity == null ? "" : `(${row.quantity})`
                }}</el-button
              >
            </template>
            <div class="preview-link" v-if="row.canDownload == 1">
              <span>案件资料地址：</span>
              <el-button type="primary" link @click="setLink(row.path)">{{
                row.path
              }}</el-button>
            </div>
            <div v-else-if="row.canDownload == 2">
              <span>失败原因 : {{ row.fileError }}</span>
            </div>
          </el-popover>
          <span v-if="row.canDownload == 0">--</span>
        </template>
      </el-table-column>
      <el-table-column
        label="产品类型"
        align="center"
        key="productName"
        prop="productName"
        show-overflow-tooltip
        v-if="columns[5].visible"
      />
      <el-table-column
        label="委案批次号"
        align="center"
        key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum"
        width="180"
        show-overflow-tooltip
        v-if="columns[6].visible"
      />
      <el-table-column
        label="资产包名称"
        align="center"
        key="packageName"
        prop="packageName"
        width="180"
        v-if="columns[7].visible"
      />
      <el-table-column
        label="机构名称"
        align="center"
        key="outsourcingTeamName"
        width="160"
        prop="outsourcingTeamName"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="申请人"
        align="center"
        key="applicant"
        prop="applicant"
        width="120"
        v-if="columns[9].visible"
      />
      <el-table-column
        label="申请原因"
        align="center"
        key="reason"
        prop="reason"
        :width="160"
        v-if="columns[10].visible"
      />
      <el-table-column
        label="申请时间"
        align="center"
        key="applyDate"
        prop="applyDate"
        width="160"
        v-if="columns[11].visible"
      />
      <el-table-column
        label="处理人"
        align="center"
        key="reviewer"
        prop="reviewer"
        width="120"
        v-if="columns[12].visible"
      />
      <el-table-column
        label="处理状态"
        align="center"
        key="approveStart"
        prop="approveStart"
        width="120"
        :formatter="(row) => handleStateEnum[row.approveStart]"
        v-if="columns[13].visible"
      />
      <el-table-column
        label="处理时间"
        align="center"
        key="approveTime"
        prop="approveTime"
        width="160"
        v-if="columns[14].visible"
      />
      <el-table-column
        label="审核状态"
        align="center"
        width="120px"
        key="examineState"
        prop="examineState"
        v-if="columns[15].visible"
      >
        <template #default="{ row, $index }">
          <el-popover
            placement="bottom"
            :width="550"
            :ref="`popover-${$index}`"
            trigger="click"
          >
            <template #reference>
              <el-button @click="showPopover(row)" type="primary" link>{{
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
                :formatter="(row) => approveStateEnum[row.approveStart] || '--'"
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
      <el-table-column label="操作" fixed="right" width="150px">
        <template #default="{ row }">
          <div
            v-if="
              row.examineState != '已退案关闭' &&
              activeTab != 8 &&
              [null, 2].includes(row.approveStart)
            "
          >
            <el-button
              v-if="checkPermi(['assets:caseApprove:dataPass'])"
              type="text"
              :disabled="row.authority == 0"
              @click="handle(1, row)"
              >通过</el-button
            >
            <el-button
              v-if="checkPermi(['assets:caseApprove:dataNotPass'])"
              type="text"
              :disabled="row.authority == 0"
              @click="handle(0, row)"
              >不通过</el-button
            >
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

    <!-- 审核通过 -->
    <el-dialog
      title="通过操作"
      v-model="openPass"
      width="600px"
      append-to-body
      :before-close="passCancel"
      :close-on-click-modal="false"
    >
      <el-form
        v-if="fileDataList?.length > 0"
        :model="passForm"
        :rules="rules"
        ref="formPassRef"
        label-position="top"
      >
        <el-form-item label="请选择下发资料" prop="checkList">
          <div style="width: 400px">
            <el-checkbox
              v-model="checkAll"
              style="width: 400px"
              :indeterminate="isIndeterminate"
              @change="handleCheckAllChange"
              >全选</el-checkbox
            >
          </div>
          <div class="check-list">
            <el-checkbox-group
              v-model="passForm.checkList"
              @change="checkChange()"
            >
              <el-checkbox
                style="width: 250px"
                v-for="(item, index) in fileDataList"
                :key="index"
                :label="item.id"
              >
                <div class="pass-label">
                  <Tooltip :content="item.firstName" :length="20" />
                  <el-button
                    class="ml10"
                    type="text"
                    v-if="item.fileUrl"
                    :loading="loading"
                    @click="handlePreview(item)"
                    >预览</el-button
                  >
                </div>
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </el-form-item>
      </el-form>
      <div v-else style="line-height: 40px">
        <el-icon :size="36"> <Warning /> </el-icon
        ><span style="vertical-align: top; margin-left: 10px"
          >该案件暂未上传资料，请前往资料管理页面上传案件资料！</span
        >
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            :disabled="fileDataList?.length == 0"
            :loading="passLoading"
            @click="passAprove"
            >确定</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 审核不通过 -->
    <el-dialog
      title="审核不通过"
      v-model="open"
      width="600px"
      append-to-body
      :before-close="cancel"
      :close-on-click-modal="false"
    >
      <el-form :model="form" ref="formRef">
        <el-form-item label="审核原因" prop="reason">
          <el-input
            v-model="form.reason"
            type="textarea"
            placeholder="请输入"
            show-word-limit
            rows="4"
            maxlength="300"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="notPass"
            >确定审核</el-button
          >
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 预览弹窗 -->
    <el-dialog
      title="文件预览"
      v-model="previewVisible"
      width="70vw"
      destroy-on-close
      :before-close="
        (done) => {
          if (previewUrl) URL?.revokeObjectURL(previewUrl);
          previewUrl = '';
          previewError = false;
          currentPreviewBlob = null;
          done();
        }
      "
    >
      <div
        v-if="previewLoading"
        v-loading="previewLoading"
        style="
          height: 60vh;
          display: flex;
          align-items: center;
          justify-content: center;
        "
      ></div>
      <div
        v-else-if="previewError"
        style="
          height: 60vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        "
      >
        <p>
          文件预览失败，请<el-button type="text" @click="previewReload"
            >重试</el-button
          >或<el-button type="text" @click="previewDownload">下载</el-button>
        </p>
      </div>
      <iframe
        v-else-if="previewUrl"
        :src="previewUrl"
        style="width: 100%; height: 60vh; border: none"
      />
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button type="primary" @click="previewDownload">下载</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  dataRetrievalList,
  dataRetrievalnotPass,
  dataRetrievalPass,
  getExamineStates,
  getEntrustingCaseBatchNums,
  getProce,
  getTickBoxInfo,
} from "@/api/assets/caseApprove/dataRetrieval";
import {
  getHideConfig,
} from '@/api/rightBtn'
import { getProceIndex } from "@/api/assets/caseApprove";
import { getTeamTree } from "@/api/team/team";
import { getPackName } from "@/api/assets/asset/asset";
import {
  approveStatusEnum,
  approveStateEnum,
  handleStateEnum,
} from "@/utils/enum";
const store = useStore();
const props = defineProps({
  code: { type: [String, Number] },
});
const router = useRouter();
const { proxy } = getCurrentInstance();
let tabTitle ='资料申请审批'
const rangFields = ["createTime", "approveTime"]; //范围字段
const selectLoading = ref(false);
const batchs = ref([]);
const previewVisible = ref(false);
const previewUrl = ref("");
const previewLoading = ref(false);
const previewError = ref(false);
const currentPreviewRow = ref(null);
const currentPreviewBlob = ref(null);
const packageNameList = ref([]);
const teamOptions = ref([]);
const resultOptions = ref([
  { code: "all", info: "全部" },
  { code: 1, info: "匹配成功" },
  { code: 2, info: "匹配失败" },
  { code: 3, info: "匹配中" },
  { code: 4, info: "未匹配" },
]);
const gridData = ref([]);
const ExamineOptions = ref([]);
const downloadList = ref([
  { info: "全部", code: "all" },
  { info: "是", code: 1 },
  { info: "否", code: 2 },
]);
const examineStateStr = ref(undefined);
const canDownloadStr = ref(undefined);
const matchingResultsStr = ref(undefined);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: undefined,
  clientName: undefined,
  registrar: undefined,
  cnameArr: undefined,
  clientIdcard: undefined,
  createTime: [],
  approveTime: [],
  approveState: undefined,
  matchingResults: undefined,
  canDownload: undefined,
  entrustingCaseBatchNum: undefined,
  examineState: undefined,
  packageNameList: undefined,
  allQuery: false,
});

const single = ref(true);
const showSearch = ref(false);
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const activeTab = ref("2");
const ids = ref([]);
const selectedArr = ref([]);
const statistics = ref({
  caseNum: 0,
});
const caseList = ref([]);
const loading = ref(false);
const total = ref(0);
const outsourcingTeamNameList = ref([]);

const open = ref(false);
const form = ref({});
const backList = ref([]);
const subloading = ref(false);
import { checkPermi } from "@/utils/permission";

//列显示/隐藏
const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "借款人", visible: true },
  { key: 2, label: "证件号码", visible: true },
  { key: 3, label: "匹配结果（数量）", visible: true },
  { key: 4, label: "能否下载（数量）", visible: true },
  { key: 5, label: "产品类型", visible: true },
  { key: 6, label: "委案批次号", visible: true },
  { key: 7, label: "资产包名称", visible: true },
  { key: 8, label: "机构名称", visible: true },
  { key: 9, label: "申请人", visible: true },
  { key: 10, label: "申请原因", visible: true },
  { key: 11, label: "申请时间", visible: true },
  { key: 12, label: "处理人", visible: true },
  { key: 13, label: "处理状态", visible: true },
  { key: 14, label: "处理时间", visible: true },
  { key: 15, label: "审核状态", visible: true },
]);

onMounted(() => {
  getHideConfig({tabTitle}).then((res)=>{
    columns.value = columns.value.map(item => {
        return {
          ...item,
          visible: !res.data.valueList.includes(item.label)
        };
      });
  })
});
//审核通过
const openPass = ref(false);
const passForm = ref({
  checkList: [],
});
const rules = ref({
  checkList: [{ required: true, message: "请选择下发资料", trigger: "change" }],
});
const isIndeterminate = ref(false);
const checkAll = ref(false);
const fileDataList = ref([]);
const passLoading = ref(false);

// 处理案件ID输入，自动转换中文逗号为英文逗号
function handleCaseIdInput() {
  if (queryParams.value.caseId) {
    // 将中文逗号转换为英文逗号
    queryParams.value.caseId = queryParams.value.caseId.replace(/，/g, ",");
    // 去除多余的空格
    queryParams.value.caseId = queryParams.value.caseId
      .replace(/\s*,\s*/g, ",")
      .trim();
  }
}

//获取列表数据
function getList() {
  handleCaseIdInput();
  loading.value = true;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  req.examineState =
    examineStateStr.value == "全部" ? undefined : examineStateStr.value;
  req.cnameArr = outsourcingTeamNameList.value;
  req.canDownload =
    canDownloadStr.value == "all" ? undefined : canDownloadStr.value;
  req.matchingResults =
    matchingResultsStr.value == "all" ? undefined : matchingResultsStr.value;
  req.approveState = activeTab.value == "全部" ? undefined : activeTab.value;

  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (req.caseId) {
    req.caseIdsArr = req.caseId
      .split(",")
      .filter((id) => id.trim())
      .join(",");
    delete req.caseId;
  }

  dataRetrievalList(proxy.addFieldsRange(req, rangFields))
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

// 导出
function handleDownload() {
  let reqForm = {};

  if (queryParams.value.allQuery) {
    // 搜索结果全选：将所有字段提升到 reqForm 根级别
    reqForm = JSON.parse(JSON.stringify(queryParams.value));
    reqForm.pageNum = undefined;
    reqForm.pageSize = undefined;

    // 处理 entrustingBatchNum
    if (reqForm.entrustingBatchNum?.length) {
      reqForm.entrustingBatchNum = String(reqForm.entrustingBatchNum);
    }

    // 处理 examineState
    if (reqForm.examineState?.length) {
      reqForm.examineState = String(reqForm.examineState);
    }

    // 处理范围字段
    reqForm = proxy.addFieldsRange(reqForm, rangFields);

    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (reqForm.caseId) {
      reqForm.caseIdsArr = reqForm.caseId
        .split(",")
        .filter((id) => id.trim())
        .join(",");
      delete reqForm.caseId;
    }

    // 处理 cnameArr
    if (outsourcingTeamNameList.value?.length > 0) {
      reqForm.cnameArr = outsourcingTeamNameList.value;
    }

    // 处理其他字段
    reqForm.examineState =
      examineStateStr.value == "全部" ? undefined : examineStateStr.value;
    reqForm.canDownload =
      canDownloadStr.value == "all" ? undefined : canDownloadStr.value;
    reqForm.matchingResults =
      matchingResultsStr.value == "all" ? undefined : matchingResultsStr.value;
  } else {
    // 本页选中：只传 ids
    reqForm.ids = ids.value;
  }

  reqForm.approveState =
    activeTab.value == "全部" ? undefined : activeTab.value;
  proxy.downloadforjson(
    "/caseManage/approve/retrieval/exportRetrieval",
    reqForm,
    `资料申请审批列表_${+new Date()}.xlsx`,
  );
}
// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`;
  router.push({ path });
}

// 预览
function handlePreview(row) {
  if (!row?.fileUrl) return;
  currentPreviewRow.value = row;
  previewUrl.value = "";
  previewError.value = false;
  previewLoading.value = true;
  previewVisible.value = true;

  const xhr = new XMLHttpRequest();
  xhr.open("GET", row.fileUrl, true);
  xhr.responseType = "blob";
  xhr.onload = () => {
    previewLoading.value = false;
    if (xhr.status === 200) {
      const blob = xhr.response;
      const contentType = blob.type;
      currentPreviewBlob.value = blob;

      if (
        contentType === "application/pdf" ||
        contentType.startsWith("image/")
      ) {
        previewUrl.value = URL.createObjectURL(blob);
        previewError.value = false;
      } else {
        previewError.value = true;
      }
    } else {
      previewError.value = true;
    }
  };
  xhr.onerror = () => {
    previewLoading.value = false;
    previewError.value = true;
  };
  xhr.send();
}

// 重试预览
function previewReload() {
  if (currentPreviewRow.value) {
    handlePreview(currentPreviewRow.value);
  }
}

// 下载预览文件
function previewDownload() {
  if (currentPreviewBlob.value && currentPreviewRow.value) {
    const disposition = "";
    let filename = currentPreviewRow.value.fileName || "文件";
    try {
      // 尝试从 blob metadata 获取文件名
      if (currentPreviewRow.value.originalFilename) {
        filename = currentPreviewRow.value.originalFilename;
      }
    } catch (e) {}
    downloadBlob(currentPreviewBlob.value, filename);
  } else if (currentPreviewRow.value?.fileUrl) {
    const url = currentPreviewRow.value.fileUrl;
    const name = currentPreviewRow.value.fileName || "文件";
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.responseType = "blob";
    xhr.onload = () => {
      if (xhr.status === 200) {
        downloadBlob(xhr.response, name);
      }
    };
    xhr.send();
  }
}

// 通用 blob 下载
function downloadBlob(blob, filename) {
  const link = document.createElement("a");
  const objectUrl = URL.createObjectURL(blob);
  link.style.display = "none";
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  URL.revokeObjectURL(objectUrl);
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

//获取机构名称
function getTeamOptions(val) {
  if (!val) return;
  getTeamTree()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => {});
}

//点击复制
function setLink(text) {
  proxy.copyUrl(text);
  proxy.$modal.msgSuccess("复制成功！");
}

//获取审核状态下拉
function ExamineStates(val) {
  if (!val) return;
  selectLoading.value = true;
  getExamineStates()
    .then((res) => {
      ExamineOptions.value = [];
      ExamineOptions.value.push({ code: "全部", info: "全部" });
      res.data.forEach((item, index) => {
        ExamineOptions.value.push(item);
      });
    })
    .finally(() => {
      selectedArr.value = [];
      ids.value = [];
      selectLoading.value = false;
    });
}

//通过全选
function handleCheckAllChange() {
  passForm.value.checkList = checkAll.value
    ? fileDataList.value.map((item) => item.id)
    : [];
  isIndeterminate.value = false;
}

//通过选中单个选择框
function checkChange() {
  checkAll.value =
    passForm.value.checkList?.length == fileDataList.value?.length;
  isIndeterminate.value = checkAll.value
    ? false
    : passForm.value.checkList?.length === 0
      ? false
      : passForm.value.checkList?.length !== fileDataList.value?.length;
}

//匹配结果
function matchingResultsFor(matchingResults) {
  return ["--", "匹配成功", "匹配失败", "匹配中", "未匹配"][matchingResults];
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
  let req = { applyId: row.id, code: props.code };
  getProceIndex(req).then((res) => {
    gridData.value = res.data;
  });
}

//搜索
function handleQuery() {
  selectedArr.value = [];
  ids.value = [];
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    clientName: undefined,
    registrar: undefined,
    cnameArr: undefined,
    clientIdcard: undefined,
    createTime: [],
    approveTime: [],
    approveState: undefined,
    matchingResults: undefined,
    canDownload: undefined,
    entrustingCaseBatchNum: undefined,
    examineState: undefined,
    packageNameList: undefined,
    allQuery: false,
  };
  packageNameList.value = [];
  outsourcingTeamNameList.value = [];
  examineStateStr.value = undefined;
  canDownloadStr.value = undefined;
  matchingResultsStr.value = undefined;
  nextTick(() => {
    handleQuery();
  });
}

//审核操作
function handle(type, row) {
  let req = { queryParam: { allQuery: false } };
  if (row) {
    //操作栏
    req.ids = [row.id];
  } else {
    if (
      checkedType.value[0] === "本页选中" ||
      checkedType.value?.length === 0
    ) {
      req.ids = ids.value;
    } else {
      req.queryParam = JSON.parse(JSON.stringify(queryParams.value));
      req.queryParam.pageNum = undefined;
      req.queryParam.pageSize = undefined;
      req.queryParam.entrustingBatchNum = queryParams.value.entrustingBatchNum
        ?.length
        ? String(queryParams.value.entrustingBatchNum)
        : undefined;
      req.queryParam.examineState = queryParams.value.examineState?.length
        ? String(queryParams.value.examineState)
        : undefined;
      req.queryParam = proxy.addFieldsRange(req.queryParam, rangFields);
      req.queryParam.approveState =
        activeTab.value == "全部" ? undefined : activeTab.value;
      req.queryParam.cnameArr =
        queryParams.value?.cnameArr?.length > 0
          ? queryParams.value.cnameArr?.split(",")
          : undefined;
    }
  }
  if (type) {
    //通过
    req.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
    openPass.value = true;
    getPassFile(req.ids);
    Object.assign(passForm.value, req);
  } else {
    reset();
    req.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
    Object.assign(form.value, req);

    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (form.value.caseId) {
      form.value.caseIdsArr = form.value.caseId
        .split(",")
        .filter((id) => id.trim())
        .join(",");
      delete form.value.caseId;
    }

    // 处理queryParam中的案件ID
    if (form.value.queryParam && form.value.queryParam.caseId) {
      form.value.queryParam.caseIdsArr = form.value.queryParam.caseId
        .split(",")
        .filter((id) => id.trim())
        .join(",");
      delete form.value.queryParam.caseId;
    }

    open.value = true;
  }
}

// 获取审核通过文件
function getPassFile(id) {
  let req = {
    id: id.toString(),
  };
  getTickBoxInfo(req).then((res) => {
    fileDataList.value = res.data;
    passForm.value.checkList = [];
    res.data.forEach((item, index) => {
      if (item.tickSign == 0) {
        passForm.value.checkList.push(item.id);
      }
    });
    isIndeterminate.value = passForm.value.checkList?.length > 0;
  });
}

//通过审批
function passAprove() {
  let checkFileId = fileDataList.value.map((item) => {
    if (passForm.value.checkList.includes(item.id)) {
      return item.id;
    }
  });
  proxy.$refs["formPassRef"].validate((valid) => {
    if (valid) {
      passLoading.value = true;
      let req = {
        ids: passForm.value.ids,
        queryParam: passForm.value.queryParam,
        checkFileId: checkFileId.filter(Boolean).toString(),
        approveState: passForm.value.approveState,
      };
      dataRetrievalPass(req)
        .then((res) => {
          passLoading.value = false;
          proxy.$modal.msgSuccess("操作成功！");
          passCancel();
          getList();
        })
        .catch(() => {
          passLoading.value = false;
        });
    }
  });
}

//提交审核不通过
function notPass() {
  form.value.reason = form.value.reason == "" ? undefined : form.value.reason;
  subloading.value = true;
  dataRetrievalnotPass(form.value)
    .then(() => {
      subloading.value = false;
      proxy.$modal.msgSuccess("操作成功！");
      getList();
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
  subloading.value = false;
}

//重置通过表单
function passReset() {
  proxy.resetForm("formPassRef");
  passForm.value = {
    checkList: [],
  };
  fileDataList.value = [];
}

//取消审核不通过
function cancel() {
  if (subloading.value) return false;
  reset();
  open.value = false;
}

//取消审核通过
function passCancel() {
  if (passLoading.value) return false;
  passReset();
  openPass.value = false;
  checkAll.value = false;
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value?.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value?.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    caseList.value?.length > 0 &&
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
    if (selectedArr.value?.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
}

//表格行能否选择
function checkSelectable() {
  console.log(queryParams.value.allQuery);
  if (queryParams.value.allQuery) {
    return false;
  } else {
    return true;
  }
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
  if (newval?.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable()
          .then((res) => {})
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

/**
 * 监听选中数据和选择类型的变化，实时更新案件量统计
 * 支持两种选择模式：
 * 1. 搜索结果全选：显示搜索结果总数
 * 2. 本页选中：显示实际选中的案件数量（支持跨页选择）
 */
watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let type = newval[1][0]; // 获取当前选择类型：'本页选中' 或 '搜索结果全选'
    let select = newval[0]; // 获取当前页面选中的数据数组

    if (type === "搜索结果全选") {
      // 直接使用接口返回的total值作为案件量，不维护具体的ID数组
      statistics.value.caseNum = total.value;
      single.value = !(total.value > 0); // 控制批量操作按钮的禁用状态
    } else {
      // 【本页选中模式 或 未选中状态】需要维护跨页选择的ID数组，支持用户在不同页面间进行多选操作
      // 1. 提取当前页选中行的ID
      let pageIds = select.map((item) => item.id).filter((item) => item);
      // 2. 获取当前页所有案件的ID，用于清理之前页面的选择状态
      let caseTableIds = caseList.value.map((item) => item.id);
      // 3. 从全局选中ID数组中移除当前页的所有ID，避免重复计算
      ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
      // 4. 将当前页新选中的ID合并到全局ID数组中，使用Set去重
      ids.value = [...new Set([...ids.value, ...pageIds])];
      // 5. 更新批量操作按钮的状态
      single.value = !(ids.value?.length > 0);
      // 6. 根据实际选中的ID数量更新案件量统计
      if (ids.value?.length > 0) {
        statistics.value.caseNum = ids.value?.length; // 显示实际选中的案件数量
      } else {
        statistics.value.caseNum = 0; // 未选中任何案件时显示0
      }
    }
  });
});
const isAdmin = computed(() => store.getters.isAdmin);
</script>
<style lang="scss">
.check-list {
  .el-checkbox-group {
    min-height: 45vh;
    overflow: auto;
  }
}
</style>
<style lang="scss" scoped>
:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

.check-list {
  width: 100%;
}

.handle-div {
  display: flex;

  div {
    flex: 1;
  }

  .right {
    text-align: right;
  }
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

.preview-link {
  word-break: break-all;
}

.pass-label {
  display: flex;
  align-items: center;
}
</style>
