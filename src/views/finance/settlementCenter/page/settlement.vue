<template>
  <div>
    <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="120px" >
      <el-form-item label="机构名称：" prop="teamName">
        <el-input v-model="queryParams.teamName" placeholder="请输入搜索关键字" />
      </el-form-item>
      <el-form-item label="日期：" prop="settlementDate">
        <el-date-picker v-model="queryParams.settlementDate" type="month" value-format="YYYY-M" placeholder="yyyy-MM" />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)" >重置</el-button >
        <el-button type="primary" @click="antiShake(handleQuery)"> 搜索 </el-button>
      </el-form-item>
    </el-form>
    <div class="operation">
      <el-button type="primary" :disabled="activeName != '2'" v-if="checkPermi(['finance:settlementCenter:submitCom'])" @click="defCommission()" > 确认结佣 </el-button>
      <el-button type="primary" @click="handleExport" v-if="checkPermi(['finance:settlementCenter:export'])" :disabled="!['2', '3'].includes(activeName)" > 导出 </el-button>
    </div>
    <el-tabs v-model="activeName" @tab-change="tabChange">
      <!-- <el-tab-pane v-for="(item,index) in stateList" :key="index" :label="item.info" :name="item.code" /> -->
      <el-tab-pane label="待处理" name="0" />
      <el-tab-pane label="待确认" name="1" />
      <el-tab-pane label="已驳回" name="4" />
      <el-tab-pane label="已确认" name="2" />
      <el-tab-pane label="已结佣" name="3" />
      <el-tab-pane label="全部" name="all" />
    </el-tabs>
    <el-table
      v-loading="loading"
      :data="dataList"
      ref="multipleTableRef"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="30" align="right" />
      <el-table-column
        label="机构名称"
        prop="teamName"
        key="teamName"
        align="center"
      />
      <el-table-column
        label="日期"
        prop="settlementDate"
        key="date"
        align="center"
      />
      <el-table-column
        label="结佣日"
        prop="settlementDay"
        key="settlementDay"
        align="center"
      />
      <el-table-column
        label="回款数量"
        prop="paymentsNumber"
        key="paymentsNumber"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.paymentsNumber || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回款金额"
        prop="paymentsMoney"
        key="paymentsMoney"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.paymentsMoney || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="佣金"
        prop="brokerage"
        key="brokerage"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.brokerage || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="状态" key="states" align="center">
        <template #default="scope">
          <div>
            <span v-if="scope.row.states != '4'">
              {{ statusFor(scope.row.states) }}
            </span>
            <el-popover
              placement="bottom"
              :width="400"
              :ref="`popover-${scope.$index}`"
              title="驳回原因"
              trigger="hover"
              v-else
            >
              <template #reference>
                <el-button type="primary" link>
                  {{ statusFor(scope.row.states) }}
                </el-button>
              </template>
              <span>{{
                scope.row.rejectReason && scope.row.rejectReason?.length > 0
                  ? scope.row.rejectReason
                  : `--`
              }}</span>
            </el-popover>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="生成时间"
        prop="createTime"
        key="createTime"
        align="center"
      />
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <div>
            <el-button
              type="primary"
              v-if="checkPermi(['finance:settlementCenter:details'])"
              link
              @click="toDetail(scope.row)"
            >
              详情
            </el-button>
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

    <!-- 上传结佣凭证 -->
    <commissionVue ref="commissionVueRef" @getList="getList" />
  </div>
</template>

<script setup>
import { selectTeamBrokerage, getStatus } from "@/api/finance/settlementCenter";
import commissionVue from "../dialog/commission.vue";
import { checkPermi } from "@/utils/permission";
//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  settlementDate: undefined,
  teamName: undefined,
  states: undefined,
});
const total = ref(0);
const loading = ref(false);
const activeName = ref("0");
const dataList = ref([{ status: 4, id: 4 }]);
const ids = ref([]);
const selectedArr = ref([]);
const stateList = ref([]);

// 切换tab页
function tabChange() {
  queryParams.value.pageNum = 1;
  getList();
}

// 获取结算列表
function getList() {
  queryParams.value.states =
    activeName.value == "all" ? undefined : activeName.value;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  selectTeamBrokerage(req)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();
// 跳转详情
function toDetail(row) {
  router.push({ path: "/finance/settlement-center/details/" + row.id ,query:{teamName:`${row.teamName}${row.settlementDate}`}});
}

// 重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    settlementDate: undefined,
    teamName: undefined,
    states: undefined,
  };
  getList();
}
// 搜索
function handleQuery() {
  getList();
}

//确定结佣
function defCommission() {
  let dateList = selectedArr.value.map((item) => item.settlementDate);
  if (ids.value.length == 0)
    return proxy.$modal.msgWarning("请勾选需要结佣的数据!");
  proxy.$refs["commissionVueRef"].opendialog(ids.value, dateList);
}

//获取状态
function getBorState() {
  getStatus().then((res) => {
    stateList.value = res.data;
  });
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  ids.value = selection.map((item) => item.id);
}

//导出
function handleExport() {
  let req = {
    detailsId:
      ids.value.length > 0 ? JSON.parse(JSON.stringify(ids.value)) : undefined,
    allquery: ids.value.length > 0 ? false : true,
  };
  if(ids.value.length > 1){
    proxy.downloadforjson("/caseManage/financial/teamBrokerage/exportInformation", req, `佣金结算表.zip`);
  }else{
    proxy.downloadforjson("/caseManage/financial/teamBrokerage/exportInformation", req, `${selectedArr.value[0]?.teamName}${selectedArr.value[0]?.settlementDate}.pdf`);
  }
}

// 状态
function statusFor(status) {
  return ["待处理", "待确认", "已确认", "已结佣", "已驳回"][status];
}
</script>
<style lang="scss" scoped>
.operation {
  margin: 30px 0 20px;
}
</style>
