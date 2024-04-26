<template>
  <div class="app-container">
    <div>
      <el-button @click="toBack()" class="mr20"> 返回 </el-button>
      <el-tag size="large" v-if="brokerageDetails[activeTab]">
        {{ statesFor(brokerageDetailsStates) }}
      </el-tag>
      <el-button
        style="float: right"
        v-if="[2, 3].includes(brokerageDetails[activeTab]?.states)"
        @click="downloadExport"
        class="mr20"
      >
        导出
      </el-button>
    </div>
    <el-tabs
      v-model="activeTab"
      @tab-change="tabChange"
      type="card"
      class="demo-tabs mt20"
    >
      <el-tab-pane
        v-for="(paneLi, index) in brokerageDetails"
        :key="paneLi.id"
        :name="index"
      >
        <template #label>
          <div class="tab-label" v-if="index > 0">
            <div>已驳回详情</div>
            <div>{{ paneLi.rejectDate }}</div>
          </div>
          <div class="tab-label" v-else>
            <div>最新详情</div>
          </div>
        </template>
        <div class="reject-info" v-if="index > 0">
          <div class="reject-info-reason mt10 mb10">
            驳回原因：<span>{{ paneLi.rejectReason || `--` }}</span>
          </div>
          <div class="reject-info-time mb10">
            驳回时间：<span>{{ paneLi.rejectDate || `--` }}</span>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    <div class="returned-assets">
      <div class="returned-assets-header">
        <div class="returned-assets-header-title">1、资产回收情况</div>
        <div class="returned-assets-header-btn mb20 mr20">
          <el-button
            type="primary"
            v-if="[0, 4].includes(brokerageDetails[activeTab]?.states)"
            :disabled="![0].includes(brokerageDetails[activeTab]?.states)"
            icon="Refresh"
            @click="synchronizationData"
          >
            同步回款记录
          </el-button>
        </div>
      </div>
      <el-table :data="tableData" v-loading="loading">
        <el-table-column label="转让方" prop="transferorName" align="center" />
        <el-table-column label="资产批次号" prop="batchNum" align="center" />
        <el-table-column label="案件id" prop="caseId" align="center" />
        <el-table-column label="回款金额" prop="repaymentMoney" align="center"
        >
          <template #default="{ row }">
            {{ proxy.numFilter(row.repaymentMoney || 0) }}
          </template>
        </el-table-column>
        <el-table-column label="实际回款时间" prop="repaymentDate" align="center" />
        <el-table-column label="服务费率（%）" prop="serviceRate" align="center" />
        <el-table-column label="佣金" prop="brokerage" align="center"
        >
          <template #default="{ row }">
            {{ proxy.numFilter(row.brokerage || 0) }}
          </template>
        </el-table-column>
        <el-table-column label="账期" prop="accountPeriod" align="center" />
        <el-table-column
          label="操作"
          align="center"
          v-if="[0, 1, 4].includes(brokerageDetails[activeTab]?.states)"
        >
          <template #default="scope">
            <div>
              <el-button
                type="primary"
                :disabled="![0].includes(brokerageDetails[activeTab]?.states)"
                link
                @click="removeAsset(scope.row.id)"
              >
                删除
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
        @pagination="getAssetsList"
      />
    </div>
    <div class="Risk-reward-punishment mt40">
      <div class="Risk-reward-punishment-title mb10">2、机构风险奖罚</div>
      <div class="Risk-reward-punishment-add mb20 text-right">
        <el-button
          class="mr20"
          type="primary"
          v-if="[0, 4].includes(brokerageDetails[activeTab]?.states)"
          :disabled="![0].includes(brokerageDetails[activeTab]?.states)"
          @click="addRisk"
        >
          添加
        </el-button>
      </div>

      <el-table v-loading="loading" :data="riskList">
        <el-table-column
          label="奖罚名称"
          prop="rewardName"
          key="rewardName"
          align="center"
        />
        <el-table-column
          label="属性"
          prop="positiveNegative"
          key="positiveNegative"
          align="center"
        >
          <template #default="scope">
            <span v-if="scope.row?.positiveNegative && scope.row?.floatingRate">{{
              `${scope.row.positiveNegative == 1 ? "+" : "-"}
                ${
                  scope.row.rewardName == "超级奖励"
                    ? scope.row.floatingRate + "%"
                    : formatNumber(scope.row.floatingRate)
                }`
            }}</span>
            <span v-else>--</span>
          </template>
        </el-table-column>
        <el-table-column
          label="备注"
          prop="remarks"
          key="remarks"
          align="center"
        >
          <template #default="scope">
            <el-tooltip placement="top">
              <template #content>
                <p style="max-width: 300px">{{ scope.row.remarks }}</p>
              </template>
              <div>
                <span>{{
                  scope.row.remarks?.length > 50
                    ? `${scope.row.remarks?.substring(0, 50)}...`
                    : scope.row.remarks
                }}</span>
              </div>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column
          label="操作"
          align="center"
          v-if="[0, 1].includes(brokerageDetails[activeTab]?.states)"
        >
          <template #default="scope">
            <div>
              <el-button
                type="primary"
                :disabled="[1].includes(brokerageDetails[activeTab]?.states)"
                link
                @click="removeRisk(scope.row.id)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="total mt40">
      <div class="total-title mb20">3、总计</div>
      <div class="total-table">
        <div>
          <div>回收合计</div>
          <div>风险奖罚合计</div>
          <div>总计</div>
        </div>
        <div>
          <div>{{ proxy.numFilter(aggregate.repaymentTotal||0) }}元</div>
          <div>{{ formatNumber((aggregate.rateTotal||0)) }}元</div>
          <div>{{ proxy.numFilter(aggregate.total||0) }}元</div>
        </div>
      </div>
    </div>
    <div class="confirmation-submit">
      <el-button
        type="primary"
        v-if="[0, 4].includes(brokerageDetails[activeTab]?.states)"
        :disabled="[4].includes(brokerageDetails[activeTab]?.states)"
        @click="sendCommission"
      >
        确认并发送佣金确认函
      </el-button>
      <el-button v-else-if="[1].includes(single)" type="info" :disabled="true">
        待确认
      </el-button>
    </div>
    <!-- 添加机构风险奖罚 -->
    <addRiskVue
      ref="addRiskVueRef"
      @getRiskList="getRiskList"
      @getTotalList="getTotalList"
    />
  </div>
</template>
<script setup name="SettlementDetails">
import {
  getAssetRecovery,
  getTeamRisk,
  getTotal,
  removeAssetRecovery,
  removeTeamRisk,
  getDetails,
  confirmSending,
  synchronizeRecords, selectTeamBrokerage,
} from "@/api/finance/settlementCenter";
import { nextTick } from "vue";
import addRiskVue from "../dialog/addRisk.vue";
import {bankNumFilter, setNumberToFixed} from "@/utils/common";
//全局配置
const { proxy } = getCurrentInstance();
const route = useRoute();
const router = useRouter();
//表格参数
const total = ref(0);
const loading = ref(false);
const riskloading = ref(false);
//tab
const activeTab = ref(0);
//查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
//佣金表数据
const riskList = ref([]);
//资产回收列表数据
const tableData = ref([]);
const single = ref(undefined);
//总计数据
const aggregate = ref({
  rateTotal: 0,
  repaymentTotal: 0,
  total: 0,
});
//佣金详情数据
const brokerageDetails = ref([]);
const brokerageDetailsStates = ref(0)

//获取佣金表详情
function getSelectDetails() {
  let req = {
    id: route.params.id,
  };
  getDetails(req)
    .then((res) => {
      brokerageDetails.value = res.data;
      single.value = brokerageDetails.value[activeTab.value].states;
      nextTick(() => {
        tabChange();
      });
    })
    selectTeamBrokerage(req)
      .then((res) => {
        brokerageDetailsStates.value = res.rows[0].states

      })
      .catch(() => {
        loading.value = false;
      });
}
getSelectDetails();
//tab切换
function tabChange() {
  getRiskList();
  getAssetsList();
  getTotalList();
}

//获取当前时间
function getNowDate() {
  let date = new Date();
  return `${date.getFullYear()}-${date.getMonth() + 1 > 10?(date.getMonth() + 1):"0"+(date.getMonth() + 1)}-${date.getDate()}`;
}

//获取机构风险奖罚
function getRiskList() {
  let req = {
    id: brokerageDetails.value[activeTab.value]?.id,
  };
  riskloading.value = true;
  getTeamRisk(req)
    .then((res) => {
      riskList.value = res.data;
      riskloading.value = false;
    })
    .catch((err) => {
      riskloading.value = false;
    });
}

// 获取机构风险奖罚列表（弹窗）
function addRisk() {
  let riskId = riskList.value.map((item) => {
    if (item.awardId) return item.awardId;
  });
  proxy.$refs["addRiskVueRef"].opendialog(
    riskId,
    route.params?.id,
    brokerageDetails.value[activeTab.value]?.id
  );
}

function formatNumber(input) {
  // 首先，检查输入是否是一个字符串
  if (typeof input === 'string') {
    // 如果是，尝试将其转换为数字
    let num = Number(input);
    // 检查转换是否成功
    if (isNaN(num)) {
      console.error('输入的字符串不能被转换为数字');
      return 0.00;
    }
    // 如果成功，使用 toFixed 方法将数字转换为保留两位小数的字符串
    return num.toFixed(2);
  } else if (typeof input === 'number') {
    // 如果输入已经是一个数字，直接使用 toFixed 方法
    return input.toFixed(2);
  } else {
    // 如果输入既不是字符串也不是数字，返回一个错误
    console.error('输入必须是一个数字或可以转换为数字的字符串');
    return 0.00;
  }
}

// 删除资产
function removeAsset(id) {
  let req = { id };
  proxy.$modal
    .confirm("是否确认删除？")
    .then((res) => {
      loading.value = true;
      return removeAssetRecovery(req);
    })
    .then(() => {
      getAssetsList();
      proxy.$modal.msgSuccess("删除成功");
    })
    .catch((err) => {
      loading.value = false;
    });
}

// 删除风险奖罚
function removeRisk(id) {
  let req = { id };
  proxy.$modal
    .confirm("是否确认删除？")
    .then((res) => {
      loading.value = true;
      return removeTeamRisk(req);
    })
    .then(() => {
      getRiskList();
      getTotalList()
      proxy.$modal.msgSuccess("删除成功");
      loading.value = false;
    })
    .catch((err) => {
      loading.value = false;
    });
}

//预览pdf
function downloadExport() {
  router.push({
    path: "/finance/settlement-setting/previewPDF",
    query: {
      designation: route.query?.teamName,
      detailsId: brokerageDetails.value[activeTab.value]?.id,
      total: total.value,
    },
  });
}

// 获取资产回收列表
function getAssetsList() {
  loading.value = true;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  req.id = brokerageDetails.value[activeTab.value].id;
  getAssetRecovery(req)
    .then((res) => {
      tableData.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .catch((err) => {
      loading.value = false;
    });
}

//获取总计
function getTotalList() {
  let req = {
    id: brokerageDetails.value[activeTab.value].id,
  };
  getTotal(req)
    .then((res) => {
      aggregate.value = res.data;
    })
    .catch((err) => {
      aggregate.value = {
        rateTotal: 0,
        repaymentTotal: 0,
        total: 0,
      };
    });
}

//确认并发送佣金函
function sendCommission() {
  let req = {
    id: brokerageDetails.value[activeTab.value].id,
  };
  proxy.$modal
    .confirm("确认并发送佣金确认函？")
    .then((res) => {
      loading.value = true;
      return confirmSending(req);
    })
    .then(() => {
      getSelectDetails();
      proxy.$modal.msgSuccess("发送成功");
    })
    .catch((err) => {
      loading.value = false;
    });
}

// 同步回款记录
function synchronizationData() {
  let req = {
    id: brokerageDetails.value[activeTab.value].id,
  };
  synchronizeRecords(req)
    .then((res) => {
      getAssetsList();
      getTotalList();
      proxy.$modal.msgSuccess("同步刷新成功！");
    })
    .catch((err) => {
      loading.value = false;
    });
}

//状态枚举
function statesFor(states) {
  return ["待处理", "待确认", "已确认", "已结佣", "已驳回"][states];
}

//返回
function toBack() {
  const obj = { path: "/settlementCenter/settlementCenter" };
  proxy.$tab.closeOpenPage(obj);
}
</script>
<style lang="scss" scoped>
.el-tabs {
  --el-tabs-header-height: 55px;
  :deep(.el-tabs__nav-wrap) {
    overflow: auto;
  }
  :deep(.el-tabs__nav-scroll) {
    display: table;
    .el-tabs__item {
      line-height: 18px;
      display: table-cell;
      vertical-align: middle;
      .tab-label {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-size: 12px;
      }
    }
  }
}
.mt40 {
  margin-top: 40px;
}
.returned-assets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.total-table {
  display: flex;
  border: 1px solid #ccc;
  & > div {
    flex: 1;
    & > div {
      width: 100%;
      display: flex;
      line-height: 50px;
      justify-content: center;
      font-size: 14px;
    }
    :nth-of-type(1) {
      border-right: none;
    }
    :nth-child(2) {
      border-top: 1px solid #ccc;
      border-bottom: 1px solid #ccc;
    }
  }
  :first-child {
    border-right: 1px solid #ccc;
  }
}
.reject-info-reason,
.reject-info-time {
  font-size: 14px;
  span {
    color: #666;
  }
}
.confirmation-submit {
  text-align: center;
  margin: 40px auto;
}
</style>
