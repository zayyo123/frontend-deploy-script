<template>
  <div class="online-filing">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24" v-loading="teamLoading">
        <div class="head-container tree-height">
          <div class="home-style">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构法院回款排名</span>
          </div>
          <div class="home-box">
            <div
              class="home-item"
              v-for="item in assetsOptions"
              :key="item.id"
              :class="{ actived: item.id == queryParams.teamId }"
              @click="clickAll(item.id)"
            >
              <div class="home-item-title">
                <span>{{ item.cname }}</span>
                <span class="home-item-count ml10">({{ item.costAmt }}元)</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <el-form
          class="form-content mt20"
          :model="queryParams"
          ref="queryRef"
          :inline="true"
          label-width="82px"
        >
          <el-form-item label="被告" prop="clientName">
            <el-input
              v-model="queryParams.clientName"
              placeholder="请输入被告"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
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
          <el-form-item label="对方账号" prop="accountNumber">
            <el-input
              style="width: 240px"
              v-model="queryParams.accountNumber"
              placeholder="请输入对方账号"
            />
          </el-form-item>
        </el-form>
        <div class="text-center">
          <el-button
            :loading="loading"
            type="primary"
            icon="Search"
            @click="antiShake(handleQuery)"
            >搜索</el-button
          >
          <el-button
            :loading="loading"
            icon="Refresh"
            @click="antiShake(resetQuery)"
            >重置</el-button
          >
        </div>
        <el-row class="mb8">
          <el-checkbox-group
            v-model="checkedType"
            @change="checkedTypeChange"
            :disabled="dataList.length === 0"
          >
            <el-checkbox
              v-for="item in checkStatus"
              :key="item.label"
              :label="item.label"
              :indeterminate="item.indeterminate"
            />
          </el-checkbox-group>
          <el-row class="ml20 text-count">
            <span>案件数量：</span
            ><span class="text-danger">{{ statistics.number || 0 }}</span>
            <span class="ml10">标的额：</span>
            <span class="text-danger mr5">{{
              proxy.formatAmountWithComma(statistics.remainingDueTotal) || 0
            }}</span>
            <span class="ml10">还款金额：</span>
            <span class="text-danger">{{
              proxy.formatAmountWithComma(statistics.refundAmountTotal) || 0
            }}</span>
          </el-row>
        </el-row>
        <el-table
          v-loading="loading"
          :data="dataList"
          ref="multipleTableRef"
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
            :width="80"
          >
            <template #default="{ row }">
              <el-button type="text" @click="toDetails(row)">{{
                row.caseId
              }}</el-button>
            </template>
          </el-table-column>
          <el-table-column
            label="被告"
            prop="clientName"
            key="clientName"
            align="center"
          />
          <el-table-column
            label="对方户名"
            prop="accountName"
            key="accountName"
            align="center"
          />
          <el-table-column
            label="对方开户机构"
            prop="openingInstitution"
            key="openingInstitution"
            align="center"
          />
          <el-table-column
            label="对方账号"
            prop="accountNumber"
            key="accountNumber"
            align="center"
          />
          <el-table-column
            label="交易流水号"
            prop="serialNumber"
            key="serialNumber"
            align="center"
          />
          <el-table-column
            label="还款金额"
            prop="refundAmount"
            key="refundAmount"
            align="center"
          >
            <template #default="{ row }">
              <span>{{ proxy.formatAmountWithComma(row.refundAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="领款时间"
            prop="refundTime"
            key="refundTime"
            align="center"
            :width="180"
          />
          <el-table-column
            label="跟进人员"
            prop="createBy"
            key="createBy"
            align="center"
          />
          <el-table-column
            label="最近一次跟进时间"
            prop="createTime"
            key="createTime"
            align="center"
            :width="180"
          />
        </el-table>
        <pagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="CourtRun">
import {
  getRefundRecordList,
  getRefundRecordCount,
} from "@/api/lawsuitCenter/courtRun.js";
import { getPackName } from "@/api/assets/asset/asset";
import { executeRepayment } from "@/api/lawsuitCenter/ranking";

//全局参数
const { proxy } = getCurrentInstance();

const router = useRouter();
const route = useRoute();
//全局参数
const checkedType = ref([]);
const dataList = ref([]);
const total = ref(0);

const multipleTableRef = ref(null);

const assetsOptions = ref([]);

const caseIds = ref([]);

const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const selectedArr = ref([]); //列表选中集合
const ids = ref([]);
const data = reactive({
  queryParams: {
    caseId: undefined,
    condition: false,
    clientName: undefined,
    accountNumber: undefined,
    payFor: undefined,
    pageNum: 1,
    pageSize: 10,
  },
});
const { queryParams } = toRefs(data);
//费用字段
const textList = ref({
  LawMoney: "诉讼费",
  OpenMoney: "开庭费",
  SaveMoney: "保全费",
  CourtMoney: "回款金额",
});
//数据金额
const statistics = ref({
  number: 0,
  refundAmountTotal: 0,
  remainingDueTotal: 0,
});
const packageNameList = ref([]);
const loading = ref(false);
const teamLoading = ref(false);

// 获取排名
const getRepaymentOpt = () => {
  teamLoading.value = true;
  executeRepayment()
    .then((res) => {
      let optionsArr = res.data;
      assetsOptions.value = optionsArr.sort((a, b) => {
        return b.costAmt - a.costAmt;
      });
    })
    .finally(() => {
      teamLoading.value = false;
    });
};
getRepaymentOpt();

//获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.ids = [];
  let req = JSON.parse(JSON.stringify(queryParams.value));
  getRefundRecordList(req)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

// 获取统计金额
function getMoney() {
  if (!checkedType.value[0] || checkedType.value[0] == "本页选中") {
    queryParams.value.ids = caseIds.value;
  } else {
    delete queryParams.value.ids;
  }
  getRefundRecordCount(queryParams.value)
    .then((res) => {
      statistics.value = res.data;
    })
    .catch(() => {
      statistics.value = {
        number: 0,
        refundAmountTotal: 0,
        remainingDueTotal: 0,
      };
    });
}

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    caseId: undefined,
    condition: false,
    clientName: undefined,
    accountNumber: undefined,
    payFor: undefined,
    pageNum: 1,
    pageSize: 10,
  };
  getList();
  getRepaymentOpt();
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else if (checkedType.value?.[0] == "搜索结果全选") {
    nextTick(() => {
      dataList.value.length > 0 &&
        dataList.value.map((item) => {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        });
    });
  } else {
    dataList.value.length > 0 &&
      dataList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.condition = true;
  } else {
    queryParams.value.condition = false;
  }
}

//选择列表
function handleSelectionChange(selection) {
  caseIds.value = selection.map((item) => item.id);
  selectedArr.value = selection;
  queryParams.value.ids = caseIds.value;

  if (selectedArr.value.length) {
    //选择了案件时
    checkedType.value = queryParams.value.condition
      ? ["搜索结果全选"]
      : ["本页选中"];
    checkStatus.value.map((item) => {
      //全选/半选样式变化
      if (item.label === checkedType.value[0]) {
        item.indeterminate =
          selectedArr.value.length > 0 &&
          selectedArr.value.length < dataList.value.length;
      }
    });
  } else {
    checkedType.value = [];
  }
}

//表格行能否选择
function checkSelectable() {
  if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
    return true;
  } else {
    return false;
  }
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

// 排序搜索
const clickAll = (id) => {
  queryParams.value.teamId = id;
  getList();
};

// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`;
  router.push({ path });
}

//监听选择发生改变
watch(dataList, (newval, preval) => {
  multipleTableRef.value.toggleAllSelection();
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0];
    if (type === "本页选中") {
      getMoney();
    } else if (type === "搜索结果全选") {
      getMoney();
    } else {
      statistics.value = {
        number: 0,
        refundAmountTotal: 0,
        remainingDueTotal: 0,
      };
    }
  });
});
</script>

<style scoped>
.text-count {
  line-height: 33px;
  font-size: 14px;
  color: #333;
}
</style>
