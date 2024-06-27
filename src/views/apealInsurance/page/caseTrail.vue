<template>
  <div class="online-filing">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构开庭排名</span>
          </div>
          <div class="home-box">
            <div
              class="home-item"
              v-for="item in assetsOptionsComputed"
              :key="item.id"
              :class="{ actived: item.id == queryParams.teamId }"
              @click="clickAll(item)"
            >
              <div class="home-item-title">
                <span>{{ item.cname }}</span>
                <span class="home-item-count ml10">({{ item.teamCaseCount }})</span>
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
          <el-form-item label="被告" prop="clientName">
            <el-input
              v-model="queryParams.clientName"
              placeholder="请输入"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="开庭律师" prop="trialLawyer">
            <el-input
              v-model="queryParams.trialLawyer"
              placeholder="请输入开庭律师"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="开庭时间" prop="trialTime">
            <el-date-picker
              v-model="queryParams.trialTime"
              value-format="YYYY-MM-DD"
              style="width: 240px"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            ></el-date-picker>
          </el-form-item>
          <el-form-item label="开庭法院" prop="trialCourt">
            <el-select v-model="queryParams.trialCourt" style="width: 240px">
              <el-option
                v-for="item in courtSelectData"
                :key="item.code"
                :label="item.info"
                :value="item.code"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="标的额">
            <el-row style="width: 240px">
              <el-col :span="11">
                <el-input v-model="queryParams.amount1" clearable />
              </el-col>
              <el-col :span="2" class="text-center">
                <span>-</span>
              </el-col>
              <el-col :span="11">
                <el-input v-model="queryParams.amount2" clearable />
              </el-col>
            </el-row>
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
          <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)"
            >重置</el-button
          >
        </div>

        <div class="mb20">
          <el-button :disabled="single" type="primary" @click="exportFile"
            >批量导出</el-button
          >
        </div>

        <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
          <el-tab-pane label="已缴费" name="已缴费"></el-tab-pane>
          <el-tab-pane label="已预约开庭" name="已预约开庭"></el-tab-pane>
          <el-tab-pane label="开庭进行中" name="开庭进行中"></el-tab-pane>
          <el-tab-pane label="开庭完成" name="开庭完成"></el-tab-pane>
          <el-tab-pane label="全部" name="all"></el-tab-pane>
        </el-tabs>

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
          <div class="ml20 text-count">
            <span>案件数量：</span
            ><span class="text-danger mr10">{{ statistics.number || 0 }}</span>
            <span>标的额：</span>
            <span class="text-danger ml10 mr10">{{
              statistics.entrustMoneyTotal.toFixed(2) || 0
            }}</span>
            <span>缴费金额：</span>
            <span class="text-danger ml10">{{
              statistics.residualPrincipalTotal.toFixed(2) || 0
            }}</span>
          </div>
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
          <el-table-column label="案件ID" align="left" key="caseId" prop="caseId">
            <template #default="{ row }">
              <el-button type="text" @click="toDetails(row)">{{ row.caseId }}</el-button>
            </template>
          </el-table-column>
          <el-table-column label="被告" align="center" prop="clientName" />
          <el-table-column label="标的额" align="center" prop="remainingDue" />
          <el-table-column
            label="身份证号码"
            align="center"
            prop="clientIdcard"
            :width="180"
          />
          <el-table-column label="户籍地" align="center" prop="clientCensusRegister" />
          <el-table-column label="开庭律所" align="center" prop="trialLawyer" />
          <el-table-column label="承办律师" align="center" prop="undertakingLawyer" />
          <el-table-column label="开庭次数" align="center" prop="trialSum" />
          <el-table-column
            label="开庭时间"
            align="center"
            prop="trialTime"
            :width="180"
          />
          <el-table-column label="缴费金额" align="center" prop="costAmt" />
          <el-table-column label="开庭法院" align="center" prop="trialCourt" />
          <el-table-column label="开庭方式" align="center" prop="trialMethod" />
          <el-table-column label="服务内容" align="center" prop="content" />
          <el-table-column label="跟进人员" align="center" prop="updateBy" />
          <el-table-column
            label="最近一次跟进时间"
            align="center"
            prop="updateTime"
            :width="180"
          />
          <el-table-column label="操作" align="center" :width="200">
            <template #default>
              <el-button type="text">查看详情</el-button>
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
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { getLawInfoList, getLawInfoCount } from "@/api/apealInsurance/caseTrail.js";
import { getCaseSmallStageCount } from "@/api/apealInsurance/common";
import { getPackName } from "@/api/assets/asset/asset";
//全局参数
const { proxy } = getCurrentInstance();

const emit = defineEmits(["downFile"]);

const props = defineProps({
  courtSelectData: {
    type: Array,
    default: [],
  },
});

const { courtSelectData } = toRefs(props);

const router = useRouter();
const route = useRoute();
const activeTab = ref("all");
const selectedArr = ref([]); //列表选中集合
const single = ref(true); //操作栏是否可操作
const caseIds = ref([]);
const dataList = ref([]);
const total = ref(0);
const data = reactive({
  queryParams: {
    allQuery: false,
    caseId: undefined,
    caseIds: undefined,
    clientName: undefined,
    trialLawyer: undefined,
    trialCourt: undefined,
    amount1: undefined,
    amount2: undefined,
    pageNum: 1,
    pageSize: 10,
    smallStageList: [],
  },
});
const { queryParams } = toRefs(data);
//数据金额
const statistics = ref({
  number: 0,
  entrustMoneyTotal: 0,
  residualPrincipalTotal: 0,
});

const backList = ref([]);
const loading = ref(false);

const multipleTableRef = ref(null);

const checkedType = ref(["本页选中"]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);

const assetsOptions = ref([]);

const activeTabArr = ref(["已缴费", "已预约开庭", "开庭进行中", "开庭完成"]);

const rangFields = ["trialTime"];

//点击全部
function clickAll() {
  router.push({
    name: "home",
  });
}
const assetsOptionsComputed = computed(() =>
  assetsOptions.value.sort((a, b) => b.count - a.count)
);

//获取资产包
function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data;
  });
}
getPackList();

//获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.smallStageList = [];
  queryParams.value.caseIds = [];
  if (activeTab.value == "all") {
    queryParams.value.smallStageList = activeTabArr.value;
  } else {
    queryParams.value.smallStageList.push(activeTab.value);
  }
  getLawInfoList(proxy.addFieldsRange(queryParams.value, rangFields))
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

const getStageCount = () => {
  getCaseSmallStageCount(queryParams.value).then((res) => {
    assetsOptions.value = res.data;
  });
};
getStageCount();

// 获取统计金额
function getMoney() {
  getLawInfoCount(queryParams.value).then((res) => {
    statistics.value = res.data;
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
    allQuery: false,
    caseId: undefined,
    caseIds: undefined,
    clientName: undefined,
    trialLawyer: undefined,
    trialCourt: undefined,
    amount1: undefined,
    amount2: undefined,
    pageNum: 1,
    pageSize: 10,
    smallStageList: [],
  };
  getList();
}

//切换
function tabChange(value) {
  activeTab.value = value.props.name;
  getList();
  getStageCount();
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
    queryParams.value.allQuery = true;
    delete queryParams.value.caseIds;
  } else {
    queryParams.value.allQuery = false;
    queryParams.value.caseIds = caseIds.value;
  }
}

//选择列表
function handleSelectionChange(selection) {
  caseIds.value = selection.map((item) => item.caseId);
  selectedArr.value = selection;
  single.value = !(selection.length > 0);
  queryParams.value.caseIds = caseIds.value;

  if (selectedArr.value.length) {
    //选择了案件时
    checkedType.value = queryParams.value.allQuery ? ["搜索结果全选"] : ["本页选中"];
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

const exportFile = () => {
  queryParams.value.caseIds = queryParams.value.allQuery ? undefined : caseIds.value;
  emit("downFile", proxy.addFieldsRange(queryParams.value, rangFields));
};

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
        entrustMoneyTotal: 0,
        residualPrincipalTotal: 0,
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
