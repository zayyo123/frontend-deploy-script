<template>
  <div class="app-container belong-container">
    <el-form :class="!showSearch && 'form-h50'" :model="queryParams" ref="queryRef" :inline="true" label-width="auto">
      <el-form-item label="案件ID" prop="caseId">
        <InputNum v-model="queryParams.caseId" placeholder="请输入案件ID" clearable style="width: 320px" />
      </el-form-item>
      <el-form-item label="账单ID" prop="id">
        <InputNum v-model="queryParams.id" placeholder="请输入账单ID" clearable style="width: 320px" />
      </el-form-item>
      <el-form-item label="债务人姓名" prop="debtorName">
        <el-input v-model="queryParams.debtorName" placeholder="请输入姓名" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="合同号/信用" prop="ycContractNo">
        <el-input v-model="queryParams.ycContractNo" placeholder="请输入合同号/信用" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="借据号" prop="contractNo">
        <el-input v-model="queryParams.contractNo" placeholder="请输入借据号" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="还款金额" prop="repaymentMoney">
        <el-input v-model="queryParams.repaymentMoney" placeholder="请输入还款金额" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="还款状态" prop="repaymentType">
        <el-select v-model="queryParams.repaymentType" placeholder="请输入或选择还款状态" clearable filterable
          :reserve-keyword="false" style="width: 320px">
          <el-option
            v-for="item in settlementStatus"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="交易流水号" prop="orderNo">
        <el-input v-model="queryParams.orderNo" placeholder="请输入交易流水号" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="回款类型" prop="collectionType">
        <el-select v-model="queryParams.collectionType" placeholder="请选择回款类型" clearable filterable
          :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip style="width: 320px">
          <el-option
            v-for="item in collectionTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="转账银行卡" prop="bankCardNumber">
        <el-input v-model="queryParams.bankCardNumber" placeholder="请输入转账银行卡" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="转账人姓名" prop="transferorName">
        <el-input v-model="queryParams.transferorName" placeholder="请输入转账人姓名" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="转账备注" prop="transferRemarks">
        <el-input v-model="queryParams.transferRemarks" placeholder="请输入转账备注" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="转让方" prop="ownerName">
        <el-input v-model="queryParams.ownerName" placeholder="请输入转让方" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable :reserve-keyword="false"
          :loading="selectloading" @focus="BatchList" style="width: 320px">
          <el-option v-for="item in batchOptions" :key="item.batchNum" :label="item.batchNum" :value="item.batchNum" />
        </el-select>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingCaseBatchNum">
        <el-select v-model="queryParams.entrustingCaseBatchNum" placeholder="请选择委案批次号" clearable filterable :reserve-keyword="false"
          :loading="selectloading" @focus="getNewBatchOptions" style="width: 320px">
          <el-option v-for="item in newBatchOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="机构名称" prop="outsourcingTeamName">
        <el-select v-model="queryParams.outsourcingTeamName" placeholder="请选择机构名称" :loading="selectloading" clearable
          filterable :reserve-keyword="false" style="width: 320px">
          <el-option v-for="item in teamOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="交易时间">
        <el-date-picker v-model="queryParams.repaymentTimeStr" value-format="YYYY-MM-DD" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px" />
      </el-form-item>
      <el-form-item label="入账时间">
        <el-date-picker v-model="queryParams.belongTime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px" />
      </el-form-item>
      <el-form-item label="归属时间">
        <el-date-picker v-model="queryParams.createTime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px" />
      </el-form-item>
      <el-form-item label="锁定时间">
        <el-date-picker v-model="queryParams.lockTime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px" />
      </el-form-item>
      <el-form-item label="导入时间">
        <el-date-picker v-model="queryParams.importTime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px" />
      </el-form-item>
      <el-form-item label="导入人员" prop="updateBy">
        <el-input v-model="queryParams.updateBy" placeholder="请输入导入人员" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="还款日所属账龄" prop="repayAgeingList">
        <el-select v-model="queryParams.repayAgeingList" multiple collapse-tags collapse-tags-tooltip
          placeholder="请选择还款日所属账龄" clearable filterable :reserve-keyword="false" :loading="selectloading"
          style="width: 320px" @visible-change="getAgeRangeOptions">
          <el-option v-for="item in ageRangeOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否有备注" prop="remarkFlag">
        <el-select v-model="queryParams.remarkFlag" placeholder="请选择是否有备注" clearable filterable
          :reserve-keyword="false" style="width: 320px">
          <el-option
            v-for="(label, value) in isNoEnum"
            :key="value"
            :label="label"
            :value="value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center mb8">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="mb8">
      <el-button v-loading="loading" v-if="checkPermi(['finance:belong:export'])" type="primary" plain
        @click="downTable" :disabled="single">导出</el-button>
      <el-button v-loading="loading" v-if="checkPermi(['finance:belong:batchDelete']) && activeTab == '0'" type="danger"
        plain @click="removeList" :disabled="single">批量删除</el-button>
      <el-button v-loading="loading" v-if="checkPermi(['finance:belong:import'])" type="success" plain
        @click="downloadTpl">下载模板</el-button>
      <FileUpload v-loading="loading" v-if="checkPermi(['finance:belong:import'])" autoUpload class="file-upload"
        btnType="success" btnText="更新" :fileType="fileType" v-model:fileList="fileList"
        uploadFileUrl="/caseManage/financial/bill/updateExcelData" :fileSize="100" />
      <el-button v-loading="loading" v-if="checkPermi(['finance:belong:belongTime'])" type="success" plain
        @click="handleOpenDateDialog('belongTime')" :disabled="single">绑定归属时间</el-button>
      <el-button v-loading="loading" v-if="checkPermi(['finance:belong:lock'])" type="success" plain
        @click="handleOpenDateDialog('lockTime')" :disabled="single">绑定锁定时间</el-button>
    </div>
    <div class="operation-revealing-area">
      <el-row>
        <el-checkbox-group v-model="checkedType" @change="checkedTypeChange">
          <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
            :indeterminate="item.indeterminate" :disabled="dataList.length === 0" />
        </el-checkbox-group>

        <div class="text-flex ml20">
          <span>还款笔数：</span>
          <span class="text-danger">
            {{ (statistics.caseNum || 0) }}</span>
          <span class="ml10">合计还款金额（元）：</span>
          <span class="text-danger">
            {{  proxy.numFilter(statistics.payMoney || 0) }}</span>
        </div>
      </el-row>
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
    </div>
    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="全部" name="全部" />
      <el-tab-pane label="未归属" name="0" />
      <el-tab-pane label="已归属" name="1" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @sort-change="sortChange"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="账单ID" align="center" min-width="160" v-if="columns[2].visible" prop="id" />
      <el-table-column label="案件ID" align="center" min-width="120" v-if="columns[3].visible" prop="caseId">
        <template #default="{ row }">
          <el-button type="text" @click="toDetails(row)">{{ row.caseId }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="资产包名称" align="center" min-width="180" v-if="columns[4].visible" prop="packageName" />
      <el-table-column label="产品" align="center" min-width="120" v-if="columns[5].visible" prop="productName" />
      <el-table-column label="批次号" align="center" min-width="180" v-if="columns[6].visible" prop="batchNum" />
      <el-table-column label="委案批次号" align="center" min-width="220" v-if="columns[7].visible"
        prop="entrustingCaseBatchNum" />
      <el-table-column label="归属团队" align="center" min-width="160" v-if="columns[8].visible" prop="outsourcingTeamName">
        <template #default="{ row }">
          <span>{{ row.outsourcingTeamName ? row.outsourcingTeamName : '未归属' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="债务人姓名" align="center" min-width="120" v-if="columns[9].visible" prop="debtorName" />
      <el-table-column label="身份证号" align="center" min-width="180" v-if="columns[10].visible" prop="idNumber" />
      <el-table-column label="合同编号/信用" align="center" min-width="180" v-if="columns[11].visible" prop="ycContractNo" />
      <el-table-column label="借据号" align="center" min-width="180" v-if="columns[12].visible" prop="contractNo" />
      <el-table-column label="还款金额" align="center" min-width="120" v-if="columns[13].visible"
        :formatter="row => numFilter(row.repaymentMoney)" prop="repaymentMoney" />
      <el-table-column label="还款时间" align="center" min-width="160" v-if="columns[14].visible" prop="repaymentTime">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.repaymentTime) }}
        </template>
      </el-table-column>
      <el-table-column label="还款日所属账龄" align="center" min-width="140" v-if="columns[40].visible" prop="repayAgeing" />
      <el-table-column label="回款类型" align="center" min-width="120" v-if="columns[39].visible" prop="collectionType" />
      <el-table-column label="是否入账" align="center" min-width="120" v-if="columns[15].visible" prop="applyRepayment" />
      <el-table-column label="入账日期" align="center" min-width="120" v-if="columns[16].visible" prop="entryTime">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.entryTime) }}
        </template>
      </el-table-column>
      <el-table-column label="归属时间" align="center" min-width="120" v-if="columns[17].visible" prop="belongTime">
        <template #default="{ row }">
          <span>{{ row.belongTime ? formatDateWithSlash(row.belongTime) : ' ' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="转账人姓名" align="center" min-width="120" v-if="columns[18].visible" prop="transferorName" />
      <el-table-column label="转账银行卡" align="center" min-width="180" v-if="columns[19].visible" prop="bankCardNumber" />
      <el-table-column label="还款方式" align="center" min-width="120" v-if="columns[20].visible" prop="repaymentMode" />
      <el-table-column label="还款状态" align="center" min-width="120" v-if="columns[21].visible" prop="repaymentType" />
      <el-table-column label="案件省份" align="center" min-width="180" v-if="columns[22].visible" prop="caseIdentity" />
      <el-table-column label="是否申请减免" align="center" min-width="120" v-if="columns[23].visible" prop="applyReduction" />
      <el-table-column label="委案类型" align="center" min-width="120" v-if="columns[24].visible" prop="committeeType" />
      <el-table-column label="转账备注" align="center" min-width="120" v-if="columns[25].visible" prop="transferRemarks" />
      <el-table-column label="交易流水号" align="center" min-width="180" v-if="columns[26].visible" prop="orderNo" />
      <el-table-column label="AMC对账时间" align="center" min-width="120" v-if="columns[27].visible"
        prop="amcReconciliationTime">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.amcReconciliationTime) }}
        </template>
      </el-table-column>
      <el-table-column label="AMC结算时间" align="center" min-width="120" v-if="columns[42].visible"
        prop="amcSettlementTime">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.amcSettlementTime) }}
        </template>
      </el-table-column>
      <el-table-column label="锁定时间" align="center" min-width="160" v-if="columns[28].visible" prop="lockTime">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.lockTime) }}
        </template>
      </el-table-column>
      <el-table-column label="锁定说明" align="center" min-width="160" v-if="columns[29].visible" prop="lockRemark" />
      <el-table-column label="还款月份" align="center" min-width="120" v-if="columns[30].visible" prop="repaymentMonth" />
      <el-table-column label="委外结算月份" align="center" min-width="120" v-if="columns[31].visible"
        prop="outsourcingSettleMonth">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.outsourcingSettleMonth) }}
        </template>
      </el-table-column>
      <el-table-column label="导入人员" align="center" min-width="120" v-if="columns[32].visible" prop="createBy" />
      <el-table-column label="导入时间" align="center" min-width="160" v-if="columns[33].visible" prop="createTime">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column label="更新人员" align="center" min-width="120" v-if="columns[34].visible" prop="updateBy" />
      <el-table-column label="更新时间" align="center" min-width="160" v-if="columns[35].visible" prop="updateTime">
        <template #default="{ row }">
          {{ formatDateWithSlash(row.updateTime) }}
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" min-width="120" v-if="columns[41].visible" prop="remark" />
      <el-table-column label="备注1" align="center" min-width="120" v-if="columns[36].visible" prop="remarkOne" />
      <el-table-column label="备注2" align="center" min-width="120" v-if="columns[37].visible" prop="remarkTwo" />
      <el-table-column label="备注3" align="center" min-width="120" v-if="columns[38].visible" prop="remarkThree" />
      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row }">
          <el-button v-if="checkPermi(['finance:belong:edit'])" type="primary" link
            @click="handleOpenDialog('UpdateBelongRef', null, row)">编辑</el-button>
          <el-button type="primary" link v-if="checkPermi(['finance:belong:del'])"
            @click="removeBelong(row)">删除</el-button>
          <el-button v-if="row.caseId && checkPermi(['finance:belong:relieve'])" type="primary" link
            @click="disassociate(row)">解除关联</el-button>
          <el-button v-if="row.caseId && checkPermi(['finance:belong:entryTime'])" type="primary" link
            @click="handleOpenDialog('EntryTimeRef', null, row)">修正</el-button>
          <el-button
            v-if="showOffsetEntry(row)"
            type="primary"
            link
            @click="handleOffsetEntry(row)"
          >冲账</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <PaymentInfo ref="PaymentInfoRef" :getList="getList" />
    <EntryTime ref="EntryTimeRef" :getList="getList" />
    <BatchEntryTime ref="BatchEntryTimeRef" :getList="getList" />
    <UpdateBelong ref="UpdateBelongRef" :getList="getList" />
    <UpdateDate ref="UpdateDateRef" :getList="getList" :query="getParamsFun()" />
    <!-- 冲账 -->
    <offsetEntryDialog ref="OffsetEntryDialogRef" />
  </div>
</template>

<script setup name="Belong">
import PaymentInfo from './dialog/paymentInfo'
import EntryTime from './dialog/entryTime'
import BatchEntryTime from './dialog/batchEntryTime'
import { getTeamTree } from "@/api/team/team";
import { getBatchNums } from "@/api/assets/casemanage";
import FileUpload from "@/components/FileUpload/index";
import { numFilter } from "@/utils/common";
import { checkPermi } from "@/utils/permission";
import {  getRepayAgeingOption } from "@/api/assets/caseApprove/payment";
import { isNoEnum } from "@/utils/enum";

// 日期格式化函数：将 YYYY-MM-DD 格式转换为 YYYY/MM/DD，
function formatDateWithSlash(dateStr) {
  if (!dateStr) return '';
  
  // 处理ISO格式日期（包含T的格式）
  if (dateStr.includes('T')) {
    dateStr = dateStr.split('T')[0];
  }
  // 处理普通的日期时间格式
  else if (dateStr.includes(' ')) {
    dateStr = dateStr.split(' ')[0];
  }
  
  return dateStr.replace(/-/g, '/');
}
import UpdateBelong from "./dialog/updateBelong.vue";
import UpdateDate from "./dialog/updateDate.vue";
import offsetEntryDialog from './dialog/offsetEntryDialog.vue';
import { getRelevanceTeamNameApi,  } from "@/api/options";
import { getbelongList, deleteBill, batchDeleteBill, disassociateBill, financialUploadDataApi, selectAllTeamNameApi, selectEntrustingCaseBatchNumApi,selectBatchNumApi, countBill } from "@/api/finance/belong";

const { proxy } = getCurrentInstance();
const router = useRouter();
const fileType = ref(['xlsx', 'xls'])
const fileList = ref([])
const showSearch = ref(false);
const loading = ref(false);
const dataList = ref([]);
const multipleTableRef = ref();
const total = ref(0);
const ids = ref([]);
const selectedRowIds = ref([]);
const originalIds = ref([]);
const selectedArr = ref([]);
const single = ref(true);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  allQuery: false,
  caseId: undefined, // 案件ID
  id: undefined, // 账单ID
  debtorName: undefined, // 债务人姓名
  ycContractNo: undefined, // 合同号/信用
  contractNo: undefined, // 借据号
  repaymentMoney: undefined, // 还款金额
  repaymentType: undefined, // 还款状态
  collectionType: undefined, // 回款类型
  bankCardNumber: undefined, // 转账银行卡
  transferorName: undefined, // 转账人姓名
  transferRemarks: undefined, // 转账备注
  ownerName: undefined, // 转让方
  batchNum: undefined, // 批次号
  entrustingCaseBatchNum: undefined, // 委案批次号
  outsourcingTeamName: undefined, // 机构名称
  repaymentTimeStr: undefined, // 交易时间范围
  belongTime: undefined, // 入账时间范围
  createTime: undefined, // 归属时间范围
  lockTime: undefined, // 锁定时间范围
  importTime: undefined, // 导入时间范围
  createBy: undefined, // 导入人员
  orderNo: undefined, // 交易流水号
  belong: undefined, // 归属状态 (0-未归属, 1-已归属)
  repayAgeingList: [], // 还款日所属账龄
  orderBy: undefined, // 排序字段 (1-还款时间, 2-还款金额)
  sortOrder: undefined, // 排序方式 (1-升序, 2-降序)
  ids: [], // 选中的账单ID数组
  originalIds: [], // 原始ID数组
});
const rangFields = ["repaymentTimeStr", 'belongTime', 'createTime', 'importTime', 'lockTime'];
const teamOptions = ref([]);
const selectloading = ref(false);
const batchOptions = ref([]); //委案批次号
const newTeamOptions = ref([]); //新的机构名称选项
const newBatchOptions = ref([]); //新的委案批次号选项
const settlementStatus = ref([{label:"部分还款",value:"部分还款"},{label:"结清还款",value:"结清还款"}]);
const collectionTypeOptions = ref([
  {label:"债务人还款",value:"债务人还款"},
  {label:"法院退费",value:"法院退费"},
  {label:"其他",value:"其他"}
]);
const ageRangeOptions = ref([]);
const checkedType = ref([]);
const isBatchSelecting = ref(false); // 标记是否正在批量选择，避免重复触发countBill
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const activeTab = ref("0");
const statistics = ref({
  caseNum: 0,
  payMoney: 0,
});

// 列显隐信息 - 根据接口文档返回字段定义
const columns = ref([
  { key: 0, label: "导入时间", visible: true },
  { key: 1, label: "导入人员", visible: true },
  { key: 2, label: "账单ID", visible: true },
  { key: 3, label: "案件ID", visible: true },
  { key: 4, label: "资产包名称", visible: true },
  { key: 5, label: "产品", visible: true },
  { key: 6, label: "批次号", visible: true },
  { key: 7, label: "委案批次", visible: true },
  { key: 8, label: "归属团队", visible: true },
  { key: 9, label: "债务人姓名", visible: true },
  { key: 10, label: "身份证号", visible: true },
  { key: 11, label: "合同编号/信用", visible: true },
  { key: 12, label: "借据号", visible: true },
  { key: 13, label: "还款金额", visible: true },
  { key: 14, label: "还款时间", visible: true },
  { key: 15, label: "是否入账", visible: true },
  { key: 16, label: "入账日期", visible: true },
  { key: 17, label: "归属团队", visible: true },
  { key: 18, label: "转账人姓名", visible: true },
  { key: 19, label: "转账银行卡", visible: true },
  { key: 20, label: "还款方式", visible: true },
  { key: 21, label: "还款状态", visible: true },
  { key: 22, label: "案件省份", visible: true },
  { key: 23, label: "是否申请减免", visible: true },
  { key: 24, label: "委案类型", visible: true },
  { key: 25, label: "转账备注", visible: true },
  { key: 26, label: "交易流水号", visible: true },
  { key: 27, label: "AMC对账时间", visible: true },
  { key: 28, label: "锁定时间", visible: true },
  { key: 29, label: "锁定说明", visible: true },
  { key: 30, label: "还款月份", visible: true },
  { key: 31, label: "委外结算月份", visible: true },
  { key: 32, label: "导入人员", visible: true },
  { key: 33, label: "导入时间", visible: true },
  { key: 34, label: "更新人员", visible: true },
  { key: 35, label: "更新时间", visible: true },
  { key: 36, label: "备注1", visible: true },
  { key: 37, label: "备注2", visible: true },
  { key: 38, label: "备注3", visible: true },
  { key: 39, label: "回款类型", visible: true },
  { key: 40, label: "还款日所属账龄", visible: true },
  { key: 41, label: "备注", visible: true },
  { key: 42, label: "AMC结算时间", visible: true },
]);

//获取列表
function getList(pagination) {
  // 当切换分页操作时，如果勾选了本页选中，清除本页选中
  if (pagination && checkedType.value[0] === "本页选中") {
    checkedType.value = [];
    selectedArr.value = [];
    ids.value = [];
    selectedRowIds.value = [];
    originalIds.value = [];
    multipleTableRef.value.clearSelection();
  }
  
  queryParams.value.belong =
    activeTab.value == "全部" ? undefined : activeTab.value;
  let req = proxy.addFieldsRange(queryParams.value, rangFields);
  req.outsourcingTeamId =
    req.outsourcingTeamId && req.outsourcingTeamId.split(":")[1];
  req.productId = req.productId && req.productId.split(":")[1];
  
  // 处理回款类型多选，转换为逗号分隔的字符串
  if (req.collectionType && Array.isArray(req.collectionType)) {
    req.collectionType = req.collectionType.join(',');
  }

  if (req.ids && Array.isArray(req.ids) && req.ids.length > 0) {
    req.idsStr = req.ids.join(',');

  }
  
  loading.value = true;
  Promise.allSettled([
    getbelongList(req),
    getListCount()
  ]).then(([listResult, countResult]) => {
    if (listResult.status === 'fulfilled') {
      dataList.value = listResult.value.rows;
      total.value = listResult.value.total;
    }
  }).finally(() => loading.value = false);
}

//获取统计数据
async function getListCount() {
  let req = proxy.addFieldsRange(queryParams.value, rangFields);
  req.outsourcingTeamId =
    req.outsourcingTeamId && req.outsourcingTeamId.split(":")[1];
  req.productId = req.productId && req.productId.split(":")[1];
  
  // 处理回款类型多选，转换为逗号分隔的字符串
  if (req.collectionType && Array.isArray(req.collectionType)) {
    req.collectionType = req.collectionType.join(',');
  }

  // 统计时使用 id（selectedRowIds），而不是 billId
  if (checkedType.value[0] === "本页选中") {
    req.idsStr = selectedRowIds.value.join(',');
  } else if (checkedType.value[0] === "搜索结果全选") {
    req.allQuery = true;
  } else if (selectedRowIds.value.length > 0) {
    req.idsStr = selectedRowIds.value.join(',');
  }

  delete req.pageNum;
  delete req.pageSize;
  delete req.ids;
  
  return new Promise((resolve, reject) => {
    countBill(req)
      .then((res) => {
        if (res.data) {
          statistics.value.caseNum = res.data.numberOftReference || 0;
          statistics.value.payMoney = res.data.repayAmount || 0;
        }
        resolve(true);
      })
      .catch(() => {
        statistics.value.caseNum = 0;
        statistics.value.payMoney = 0;
        reject();
      });
  });
}
getList();

//编辑
function handleOpenDialog(refName, fileName, row) {
  proxy.$refs[refName].openDialog({ ...row, fileName, row })
}

// 冲账：列表返回 isOffset 为 true 表示已冲账，不再展示入口
function showOffsetEntry(row) {
  return Boolean(
    row?.caseId &&
    checkPermi(["finance:belong:offsetEntry"]) &&
    !row?.isOffset,
  );
}

// 冲账
function handleOffsetEntry(row) {
  proxy.$refs['OffsetEntryDialogRef'].openDialog(row)
}

// 专门处理日期弹窗的函数，根据选中状态传递不同的数据
function handleOpenDateDialog(fileName) {
  // 根据选中类型决定传递的数据
  if (checkedType.value[0] === "搜索结果全选") {
    // 搜索结果全选：传递搜索条件
    const searchParams = getParamsFun();
    proxy.$refs['UpdateDateRef'].openDialog({ 
      fileName,
      searchParams,
      isGlobalSelection: true
    });
  } else {
    // 获取当前实际选中的行数据
    const currentSelection = multipleTableRef.value?.getSelectionRows() || [];
    const rowsToUse = currentSelection.length > 0 ? currentSelection : selectedArr.value;
    
    if (rowsToUse.length === 0) {
      proxy.$modal.msgWarning("请先选择要操作的数据");
      return;
    }
    
    proxy.$refs['UpdateDateRef'].openDialog({ 
      fileName,
      selectedRows: rowsToUse,
      isGlobalSelection: false
    });
  }
}

//删除
function removeBelong(row) {
  const content = `删除后将无法恢复，且已关联的回款账单将变成未审核状态，是否确认删除账单ID为${row.billId}的数据项?`
  proxy.$modal.confirm(content).then(() => {
    loading.value = true;
    const reqForm = { id: row.billId }
    deleteBill(reqForm).then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    }).catch((err) => loading.value = false);
  });
}

// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`;
  router.push({ path });
}
//解除关联
function disassociate(row) {
  const content = `解除关联后该笔回款将变成未审核状态，是否确认解除关联账单ID为${row.billId}的数据项?`
  proxy.$modal.confirm(content).then(() => {
    loading.value = true;
    return disassociateBill(row.billId);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("操作成功！");
  }).catch((err) => loading.value = false);
}

//批量删除数据
function removeList() {
  const content = "删除后将无法恢复，是否继续？";
  proxy.$modal.confirm(content).then(() => {
    loading.value = true;
    return batchDeleteBill(getParamsFun());
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("操作成功！");
  }).catch((err) => loading.value = false);
}

//获取机构
function getTeamOptions() {
  selectloading.value = true;
  getRelevanceTeamNameApi().then((res) => {
    teamOptions.value = res.data;
  }).finally(() => selectloading.value = false);
}
getTeamOptions();

// 初始化新的API数据
getNewTeamOptions();
getNewBatchOptions();

//获取批次号
function BatchList() {
  selectloading.value = true;
  selectBatchNumApi().then((res) => {
    batchOptions.value = res.data.filter(v => v && v.batchNum);
  }).finally(() => {
    selectloading.value = false;
  });
}

//获取新的机构名称选项
function getNewTeamOptions() {
  selectloading.value = true;
  selectAllTeamNameApi().then((res) => {
    // 处理key-object结构，提取所有的key作为选项
    newTeamOptions.value = res.data ? Object.keys(res.data) : [];
  }).finally(() => selectloading.value = false);
}

//获取新的委案批次号选项
function getNewBatchOptions() {
  selectEntrustingCaseBatchNumApi().then((res) => {
    // 处理数组结构，直接使用数组数据
    newBatchOptions.value = res.data ? res.data.filter(v => v) : [];
  })
}

// 下载模板
function downloadTpl() {
  const reqApth = "caseManage/financial/bill/existingNullBill"
  proxy.downloadforjson(reqApth, {}, `belong_list.xlsx`);
}

//导出
function downTable() {
  const reqForm = JSON.parse(JSON.stringify(getParamsFun()))
  if (!reqForm.allQuery) {
    // 使用选中行的id而不是originalIds
    reqForm.ids = selectedArr.value.map(row => row.id).filter(Boolean)
  }
  const reqApth = "caseManage/financial/bill/existingBill"
  proxy.downloadforjson(reqApth, reqForm, `belong_list.xlsx`);
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  
  // 设置批量选择标志，防止handleSelectionChange中重复触发countBill
  isBatchSelecting.value = true;
  
  if (checkedType.value.length === 0) {
    //全不选
    multipleTableRef.value.clearSelection();
    checkStatus.value[0].indeterminate = false;
    // 清空所有选中数据
    ids.value = [];
    selectedRowIds.value = [];
    originalIds.value = [];
  } else {
    dataList.value.length > 0 &&
      dataList.value.map((item) => {
        multipleTableRef.value.toggleRowSelection(item, true);
      });
    // 显式更新selectedArr
    selectedArr.value = [...dataList.value];
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
    // 搜索结果全选时，清空ids和selectedRowIds，避免累积
    ids.value = [];
    selectedRowIds.value = [];
    originalIds.value = [];
  } else {
    queryParams.value.allQuery = false;
  }
  
  // 重置批量选择标志
  isBatchSelecting.value = false;
  
  // 注释掉这里的 getListCount()，由 watch(selectedArr) 统一触发
  // getListCount();
}

// 排序
function sortChange({ prop, order }) {
  const orderByObj = { repaymentTime: 1, repaymentMoney: 2 };
  let orderBy = orderByObj[prop];
  queryParams.value.sortOrder = order == "ascending" ? 1 : 2;
  queryParams.value.orderBy = orderBy;
  getList();
}

//搜索
function handleQuery() {
  selectedArr.value = [];
  originalIds.value = [];
  ids.value = []; // 清空 billId
  selectedRowIds.value = []; // 清空 id
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  checkedType.value = []; // 重置选中类型
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    allQuery: false,
  };
  selectedArr.value = [];
  originalIds.value = [];
  ids.value = []; // 清空 billId
  selectedRowIds.value = []; // 清空 id
  getList();
}

function tabChange() {
  selectedArr.value = [];
  ids.value = [];
    selectedRowIds.value = [];
  originalIds.value = [];
  nextTick(() => {
    handleQuery();
  });
}

//表格行能否选择
function checkSelectable() {
  return !queryParams.value.allQuery;
}

//表格选中
function selectTable() {
  return new Promise((reslove, reject) => {
    try {
      dataList.value.map((item, index) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
      reslove(true);
    } catch (error) {
      reject(error);
    }
  });
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;

  
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == dataList.value?.length && dataList.value?.length > 0) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
  
  // 如果正在批量选择中，不触发countBill（由checkedTypeChange统一触发）
  if (isBatchSelecting.value) {
    return;
  }
  
  // 触发getListCount更新统计数据

}

function getParamsFun() {
  let query = proxy.addFieldsRange(queryParams.value, rangFields);
  query.allQuery = true
  query.pageNum = undefined;
  query.pageSize = undefined;
  if (query.outsourcingTeamId) {
    query.outsourcingTeamIdStr = query.outsourcingTeamId?.split(":")[1];
  }
  query.productId = query.productId && query.productId.split(":")[1];
  query.outsourcingTeamId = undefined;
  
  // 处理回款类型多选，转换为逗号分隔的字符串
  if (query.collectionType && Array.isArray(query.collectionType)) {
    query.collectionType = query.collectionType.join(',');
  }
  
  // 还款日所属账龄保持数组格式传参
  // repayAgeingList 参数保持数组格式，不转换为逗号分隔字符串
  
  if (checkedType.value.length === 0 || checkedType.value[0] == "本页选中") {
    query = { ids: ids.value, allQuery: false, originalIds: originalIds.value };
  }
  return query
}

watch(() => fileList.value, () => {
  nextTick(() => {
    if (fileList.value.length) {
      setTimeout(() => {
        // 使用Element Plus的官方API清空文件列表
        const uploadRef = document.querySelector('.file-upload .el-upload')
        if (uploadRef && uploadRef.__vueParentComponent) {
          const uploadComponent = uploadRef.__vueParentComponent.refs.uploadRef
          if (uploadComponent && uploadComponent.clearFiles) {
            uploadComponent.clearFiles()
          }
        }
        fileList.value = []
      }, 100)
    }
  })
}, { deep: true })

// 获取账龄选项
function getAgeRangeOptions(visible) {
  if (!visible || ageRangeOptions.value.length > 0) return;
  getRepayAgeingOption().then((res)=>{
    ageRangeOptions.value = res.data
  })
}

watch(selectedArr, (newval) => {
  nextTick(() => {
    const select = newval;
    const pageBillIds = select.map((item) => item.billId).filter((item) => item);
    const pageRowIds = select.map((item) => item.id).filter((item) => item);
    const originalIds1 = select.map((item) => item.billId).filter((item) => item);
    
    // 添加选择的数据
    const caseTableBillIds = dataList.value.map((item) => item.billId);
    const caseTableRowIds = dataList.value.map((item) => item.id);
    const originalIds2 = dataList.value.map((item) => item.billId);
    
    // 如果是"本页选中"模式，只保留当前页的数据
    if (checkedType.value[0] === "本页选中") {
      ids.value = [...pageBillIds];
      selectedRowIds.value = [...pageRowIds];
      originalIds.value = [...originalIds1];
    } else {
      // 跨页选择模式：累积多页数据
      // 更新 ids (billId) - 用于删除和回显
      ids.value = ids.value.filter((item) => !caseTableBillIds.includes(item));
      ids.value = [...new Set([...ids.value, ...pageBillIds])];
      
      // 更新 selectedRowIds (id) - 用于统计和导出
      selectedRowIds.value = selectedRowIds.value.filter((item) => !caseTableRowIds.includes(item));
      selectedRowIds.value = [...new Set([...selectedRowIds.value, ...pageRowIds])];
      
      originalIds.value = originalIds.value.filter((item) => !originalIds2.includes(item));
      originalIds.value = [...new Set([...originalIds.value, ...originalIds1])];
    }
    
    single.value = !(ids.value?.length > 0);
    getListCount();
  });
});

watch(dataList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable().finally(() => queryParams.value.allQuery = true)
      });
    } else {
      nextTick(() => {
        dataList.value?.forEach((item) => {
          if (ids.value?.includes(item.billId)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      });
    }
  }
});
</script>

<style scoped>
:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}
</style>
<style lang="scss">
.belong-container {
  .file-upload {
    display: inline-block;
    margin-left: 15px;

    .el-upload-list {
      display: none;
    }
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
</style>