<template>
  <div class="online-filing">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24" v-loading="teamLoading">
        <div class="head-container tree-height">
          <div class="home-style">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构保全费排名</span>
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
          <el-form-item label="姓名" prop="clientName">
            <el-input
              v-model="queryParams.clientName"
              placeholder="请输入姓名"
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
          <el-form-item label="付款方式" prop="payMethod">
            <el-select style="width: 240px" v-model="queryParams.payMethod">
              <el-option
                v-for="item in selectPayMethod"
                :key="item.code"
                :label="item.item"
                :value="item.code"
              ></el-option>
            </el-select>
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
            <span>数量：</span>
            <span class="text-danger">{{ statistics.number || 0 }}</span>
            <span class="mr10 ml10">{{ textList[route.name] }}：</span>
            <span class="text-danger mr10">{{
              proxy.formatAmountWithComma(statistics.costAmtTotal) || 0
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
            prop="caseId"
            key="caseId"
            :width="80"
          >
            <template #default="{ row }">
              <el-button type="text" @click="toDetails(row)">{{
                row.caseId
              }}</el-button>
            </template>
          </el-table-column>
          <el-table-column
            label="姓名"
            prop="clientName"
            key="clientName"
            align="center"
          />
          <el-table-column
            label="登记时间"
            prop="createTime"
            key="createTime"
            align="center"
          />
          <el-table-column
            label="收费类型"
            prop="costType"
            key="costType"
            align="center"
          />
          <el-table-column
            label="收费金额"
            prop="costAmt"
            key="costAmt"
            align="center"
          >
            <template #default="{ row }">
              <span>{{ proxy.formatAmountWithComma(row.costAmt) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="收费日期"
            prop="costDate"
            key="costDate"
            align="center"
          />
          <el-table-column
            label="付款方式"
            prop="payMethod"
            key="payMethod"
            align="center"
          >
            <template #default> 银联支付 </template>
          </el-table-column>
          <el-table-column
            label="入账单位"
            prop="accountUnit"
            key="accountUnit"
            align="center"
          />
          <el-table-column
            label="备注"
            prop="remark"
            key="remark"
            align="center"
            show-overflow-tooltip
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

<script setup name="SaveMoney">
import {
  getPreservationFeeList,
  getPreservationFeeCount,
} from "@/api/lawsuitCenter/saveMoney";
import { getPackName } from "@/api/assets/asset/asset";
import { teamPreservationFee } from "@/api/lawsuitCenter/ranking";
//全局参数
const { proxy } = getCurrentInstance();

const props = defineProps({
  selectPayMethod: {
    type: Array,
    default: [],
  },
});

const { selectPayMethod } = toRefs(props);

const router = useRouter();
const route = useRoute();
//全局参数
const checkedType = ref([]);
const dataList = ref([]);
const total = ref(0);

const multipleTableRef = ref(null);

const assetsOptions = ref([]);

const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const caseIds = ref([]);
const selectedArr = ref([]); //列表选中集合
const ids = ref([]);
const data = reactive({
  queryParams: {
    caseId: undefined,
    clientName: undefined,
    payMethod: undefined,
    teamId: undefined,
    pageNum: 1,
    pageSize: 10,
    condition: false,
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
  costAmtTotal: 0,
});
const packageNameList = ref([]);
const loading = ref(false);
const teamLoading = ref(false);

// 获取排名
const getTeamPreservationFee = () => {
  teamLoading.value = true;
  teamPreservationFee()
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
getTeamPreservationFee();

//获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.ids = [];
  let req = JSON.parse(JSON.stringify(queryParams.value));
  getPreservationFeeList(req)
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
  getPreservationFeeCount(queryParams.value)
    .then((res) => {
      statistics.value = res.data;
    })
    .catch(() => {
      statistics.value = {
        number: 0,
        costAmtTotal: 0,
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
    clientName: undefined,
    payMethod: undefined,
    teamId: undefined,
    pageNum: 1,
    pageSize: 10,
    condition: false,
  };
  getList();
  getTeamPreservationFee();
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
        costAmtTotal: 0,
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

.actived {
  background-color: #e6f7ff;
  border-right: 2px solid #1890ff;
}
</style>
