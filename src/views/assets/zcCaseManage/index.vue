<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container">
          <el-input v-model="assetsName" placeholder="请输入名称" clearable prefix-icon="Search" style="margin-bottom: 20px">
          </el-input>
        </div>
        <div class="head-container tree-height">
          <div class="home-style" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">项目</span>
          </div>
          <el-tree :data="assetsOptions" :props="{ label: 'label', children: 'children' }" :expand-on-click-node="false"
            :filter-node-method="filterNode" ref="assetsTreeRef" @node-click="handleNodeClick">
            <template #default="{ node }">
              <el-tooltip effect="light" :content="node.label" placement="right-start">
                <span class="el-tree-node__label">{{ node.label }}</span>
              </el-tooltip>
            </template>
          </el-tree>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <el-form class="form-content h-50" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef"
          :inline="true" label-width="120px">
          <el-form-item label="案件ID" prop="caseId">
            <el-input v-model="queryParams.caseId" onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
              oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" placeholder="请输入案件ID" clearable
              style="width: 240px" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="UID" prop="uid">
            <el-input v-model="queryParams.uid" placeholder="请输入UID" clearable style="width: 240px"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="姓名" prop="clientName">
            <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="手机号码" prop="clientPhone">
            <el-input v-model="queryParams.clientPhone" placeholder="请输入手机号码" clearable style="width: 240px"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="证件号码" prop="clientIdNum">
            <el-input v-model="queryParams.clientIdNum" placeholder="请输入证件号码" clearable style="width: 240px"
              @keyup.enter="handleQuery" />
          </el-form-item>

          <el-form-item label="委案金额" style="width: 358px">
            <el-row>
              <el-col :span="11">
                <el-input v-model="queryParams.clientMoney1" clearable />
              </el-col>
              <el-col :span="2" class="text-center">
                <span>-</span>
              </el-col>
              <el-col :span="11">
                <el-input v-model="queryParams.clientMoney2" clearable />
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item label="户籍地" prop="clientCensusRegister">
            <el-cascader :options="areas" filterable  ref="clientCensusRegisterRef" v-model="clientCensusRegisterList" collapse-tags-tooltip
                         collapse-tags @change="changeOption" :reserve-keyword="false" placeholder="请输入或选择地区" clearable
                         @focus="CensusRegisters" style="width: 240px" :props="{ multiple: true, value: 'label' }" />
          </el-form-item>
          <el-form-item label="状态" prop="allocateCaseState">
            <el-select v-model="queryParams.allocateCaseState" placeholder="请输入或选择状态" clearable filterable
              :reserve-keyword="false" style="width: 240px">
              <el-option label="未分配" value="未分配"></el-option>
              <el-option label="已分配" value="已分配"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="借据号" prop="contractNo">
            <el-input v-model="queryParams.contractNo" placeholder="请输入借据号" style="width: 240px" clearable />
          </el-form-item>
          <el-form-item label="资产包名称" prop="packageNameList">
            <el-select v-model="packageNameList" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
              multiple collapse-tags collapse-tags-tooltip @change="changePackageName" style="width: 240px">
              <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="text-center">
          <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
          <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </div>

        <el-row class="mb10 mt10">
          <el-button v-hasPermi="['assets:zccasemanage:allocation']" v-if="activeTab == '未结清'" plain
            :disabled="single || loading" type="primary" @click="toCaseManage">分配到案件池</el-button>
          <el-button v-hasPermi="['assets:zccasemanage:note']" plain :disabled="single || loading" type="success"
            @click="toNote()">批量发送信息</el-button>
          <el-button :disabled="single || loading" type="primary" v-hasPermi="['assets:zccasemanage:creditReport']"
            @click="handleCreditReport()">征信报送</el-button>
          <el-button plain :disabled="single || loading" type="danger" v-hasPermi="['assets:zccasemanage:download']"
            @click="handleDownload()">导出</el-button>
        </el-row>

        <el-row class="mb8 hint">
          <el-checkbox-group v-model="checkedType" @change="checkedTypeChange">
            <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
              :indeterminate="item.indeterminate" />
          </el-checkbox-group>

          <el-tooltip effect="light" placement="bottom-start">
            <div>
              <svg-icon class="hint-item text-warning" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <el-icon class="info-tip-icon" :size="16">
                  <warning-filled />
                </el-icon>
                <div>
                  <p>
                    本页选中：数据范围是当前结果页选中的案件；搜索结果全选：数据范围是当前列表的所有数据或者是当前搜索结果的全部数据合集；
                  </p>
                </div>
              </div>
            </template>
          </el-tooltip>

          <div v-loading="StatisticsLoadning" element-loading-spinner="Loading" class="text-flex ml20">
            <span>债权总金额：</span>
            <span class="text-danger mr10">{{ proxy.numFilter(statistics.totalEntrustMoney || 0) }}</span>
            <span>剩余债权总额：</span>
            <span class="text-danger mr10">{{ proxy.numFilter(statistics.totalRemainingClaims || 0) }}</span>
            <span>剩余债权本金：</span>
            <span class="text-danger mr10"> {{ proxy.numFilter(statistics.residualDebtPrincipal || 0) }}</span>
            <span>案件数量：</span><span class="text-danger">{{ proxy.formatAmountWithComma(statistics.caseNum || 0) }}</span>
          </div>
        </el-row>

        <div class="hint-flex">
          <div class="text-danger ml5">
            注意：已结清的案件不能操作分案到委托案件池；
          </div>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </div>

        <el-tabs class="mb8" v-model="activeTab" @tab-click="tabClick">
          <el-tab-pane label="未结清" name="未结清"> </el-tab-pane>
          <el-tab-pane label="已结清" name="已结清"> </el-tab-pane>
          <el-tab-pane label="全部" name="全部"> </el-tab-pane>
        </el-tabs>

        <el-table v-loading="loading" ref="multipleTableRef" :data="caseList" @sort-change="sortChange"
          @selection-change="handleSelectionChange">
          <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
          <el-table-column label="案件ID" align="left" key="id" prop="id" v-if="columns[0].visible">
            <template #default="scope">
              <router-link class="text-primary" :to="`/assets/zccasemanage-details/caseDetails/${scope.row.id}`">{{
                scope.row.id }}</router-link>
              <el-icon class="note-icon" v-if="scope.row.phoneState == 0" color="#409eff" v-hasPermi="['assets:zccasemanage:sendNote']" :size="18"
                @click="toNote(scope.row)">
                <ChatLineSquare />
              </el-icon>
              <el-icon class="note-icon" v-else color="#b6b4b4" v-hasPermi="['assets:zccasemanage:sendNote']" :size="18"
                >
                <ChatLineSquare />
              </el-icon>
            </template>
          </el-table-column>
          <el-table-column
            label="UID"
            align="center"
            key="uid"
            prop="uid"
            v-if="columns[1].visible"
          />
          <el-table-column
            label="结清状态"
            align="center"
            key="settleState"
            prop="settleState"
            v-if="columns[2].visible"
          />
          <el-table-column
            label="分配案件池状态"
            align="center"
            width="120px"
            key="allocateCaseState"
            prop="allocateCaseState"
            v-if="columns[3].visible"
          />
          <el-table-column
            label="批次号"
            align="center"
            key="batchNo"
            prop="batchNo"
            width="170px"
            v-if="columns[4].visible"
          />
          <el-table-column
            label="资产包名称"
            align="center"
            key="packageName"
            prop="packageName"
            width="170px"
            v-if="columns[5].visible"
          />
          <el-table-column
            label="产品类型"
            align="center"
            key="productName"
            prop="productName"
            v-if="columns[6].visible"
          />
          <el-table-column
            label="转让方"
            align="center"
            key="entrustingPartyName"
            prop="entrustingPartyName"
            v-if="columns[7].visible"
          />
          <el-table-column
            label="姓名"
            align="center"
            key="clientName"
            prop="clientName"
            v-if="columns[8].visible"
          />
          <el-table-column
            label="证件类型"
            align="center"
            key="clientIdType"
            prop="clientIdType"
            v-if="columns[9].visible"
          />
          <el-table-column
            label="证件号码【户籍地】"
            align="center"
            key="clientIdNum"
            prop="clientIdNum"
            v-if="columns[10].visible"
            width="168"
          >
            <template #default="scope">
              <div>
                {{ scope.row.clientIdNum }}
              </div>
              <div class="text-ellipsis">
                {{ `【${scope.row.clientCensusRegister || "--"}】` }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="手机号码"
            align="center"
            key="clientPhone"
            prop="clientPhone"
            width="120px"
            v-if="columns[11].visible"
          />
          <el-table-column
            label="债权总金额"
            align="center"
            key="entrustMoney"
            prop="entrustMoney"
            width="130px"
            sortable="entrustMoney"
            v-if="columns[12].visible"
          >
            <template #default="{ row }">
              {{ numFilter(row.entrustMoney || 0) }}
            </template>
          </el-table-column>

          <el-table-column
            label="剩余应还债权金额"
            align="center"
            key="remainingDue"
            prop="remainingDue"
            width="160px"
            sortable="remainingDue"
            v-if="columns[13].visible"
          >
            <template #default="{ row }">
              {{ proxy.numFilter(row.remainingDue || 0) }}
            </template>
          </el-table-column>
          <el-table-column
            label="剩余债权本金"
            align="center"
            key="syYhPrincipal"
            prop="syYhPrincipal"
            width="130px"
            sortable="syYhPrincipal"
            v-if="columns[14].visible"
          >
            <template #default="{ row }">
              {{ proxy.numFilter(row.syYhPrincipal || 0) }}
            </template>
          </el-table-column>
          <el-table-column
            label="逾期日期（末次）"
            align="center"
            key="overdueStart"
            prop="overdueStart"
            width="100px"
            v-if="columns[15].visible"
          />
          <el-table-column
            label="实际逾期天数"
            align="center"
            key="overdueDays"
            prop="overdueDays"
            sortable="overdueDays"
            width="100px"
            v-if="columns[16].visible"
          />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize" @pagination="getList" />
      </el-col>
    </el-row>
    <downloadProperty ref="downloadPropertyRef" />
  </div>
</template>

<script setup name="ZcCaseManage">
import downloadProperty from './dialog/downloadProperty';
import { getPackName } from "@/api/assets/asset/asset";
import { getBatchNums, getOwners, getCensusRegisters } from "@/api/assets/casemanage.js";
import { getlibrarylist, assignToCaseManage, getTree, getCaseCount, getProductOptions, creditReportPort } from "@/api/assets/zccasemanage.js";

import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const router = useRouter();
const store = useStore()
const assetsName = ref("");
const assetsOptions = ref([]);

const showSearch = ref(false);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 50,
    caseId: undefined,
    clientName: undefined,
    clientPhone: undefined,
    clientIdNum: undefined,
    batchNo: undefined,
    entrustingPartyId: undefined,
    productId: undefined,
    clientMoney1: undefined,
    clientMoney2: undefined,
    clientCensusRegister: undefined,
    allocateCaseState: undefined,
    allQuery: false,
    sortOrder: undefined,
    orderBy: undefined,
    contractNo: undefined,
    packageNameList:undefined,
    uid:undefined
  },
});
const { queryParams } = toRefs(data);

const batchs = ref([]); //批次下拉
const entrusts = ref([]); //转让方下拉
const products = ref([]); //产品类型下拉
const areas = ref([]); //户籍地
const clientCensusRegisterList = ref([]);

const single = ref(true);
const loading = ref(false);
const total = ref(0);
const caseList = ref([]);
const columns = ref([
  { key: 0, label: `案件ID`, visible: true },
  { key: 1, label: `UID`, visible: true },
  { key: 2, label: `结清状态`, visible: true },
  { key: 3, label: `分配案件池状态`, visible: true },
  { key: 4, label: `批次号`, visible: true },
  { key: 5, label: `资产包名称`, visible: true },
  { key: 6, label: `产品类型`, visible: true },
  { key: 7, label: `转让方`, visible: true },
  { key: 8, label: `姓名`, visible: true },
  { key: 9, label: `证件号码【户籍地】`, visible: true },
  { key: 10, label: `证件类型`, visible: true },
  { key: 11, label: `手机号码`, visible: true },
  { key: 12, label: `债权总金额`, visible: true },
  { key: 13, label: `剩余应还债权金额`, visible: true },
  { key: 14, label: `剩余债权本金`, visible: true },
  { key: 15, label: `逾期日期（末次）`, visible: true },
  { key: 16, label: `实际逾期天数`, visible: true },
]);

const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const caseIds = ref([]); //列表选中id集合
const selectedArr = ref([]); //列表选中集合
const statistics = ref({
  caseNum: 0,
  totalRemainingClaims: 0,
  residualDebtPrincipal: 0,
});
const StatisticsLoadning = ref(false);

const activeTab = ref("未结清");
const backList = ref([]);
const packageNameList = ref([]);
const timer = ref(null); //定时器
const clientCensusRegisterOption = ref(undefined);

//获取列表
function getList() {
  queryParams.value.settleState =
    activeTab.value == "全部" ? undefined : activeTab.value;
  loading.value = true;
  getlibrarylist(queryParams.value)
    .then((res) => {
      loading.value = false;
      caseList.value = res.rows;
      total.value = res.total;
      getStaticForQuery();
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

// 征信报送
function handleCreditReport() {
  proxy.$modal.confirm("等待信加系统接入").then(() => {
    return false
    }).finally(() => {

  })
/*  const html = `
  <div style="font-weight:bold">
    <div>确定报送征信</div>
    <div>已选择${statistics.value.caseNum}个案件进行报送征信</div>  
  </div>
  `
  proxy.$modal.confirm(html).then(() => {
    loading.value = true
    single.value = true
    let req = {
      caseIds: undefined,
      queryParams: undefined,
    };
    if (checkedType.value[0] == "本页选中" || checkedType.value[0] == undefined) {
      req.caseIds = caseIds.value;
    } else {
      req.queryParams = JSON.parse(JSON.stringify(queryParams.value));
      req.queryParams.pageNum = undefined;
      req.queryParams.pageSize = undefined;
    }

    creditReportPort(req).then(res => {
      if (res.code == 200) {
        proxy.$modal.msgSuccess('操作成功！')
      }
    }).finally(() => {
      loading.value = false
      single.value = false
    })
  })*/
}

//获取左侧树
getTree().then((res) => {
  assetsOptions.value = res.data;
});

//获取资产包
function getPackList() {
  getPackName().then(res => {
    backList.value = res.data
  })
}
getPackList();

//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString()
}



/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true;
  return data.label.indexOf(value) !== -1;
};

// 排序
function sortChange({ prop, order }) {
  let orderBy = undefined;
  switch (prop) {
    case "entrustMoney":
      orderBy = 1;
      break;
    case "remainingDue":
      orderBy = 4;
      break;
    case "syYhPrincipal":
      orderBy = 5;
      break;
    case "overdueDays":
      orderBy = 3;
      break;

    default:
      break;
  }
  queryParams.value.sortOrder = order == "ascending" ? 1 : 2;
  queryParams.value.orderBy = orderBy;
  getList();
}

// 点击项目
function clickAll() {
  queryParams.value.pageNum = 1;
  queryParams.value.entrustingPartyId = undefined;
  queryParams.value.productId = undefined;
  queryParams.value.batchNo = undefined;
  getList();
}

/** 节点单击事件 */
function handleNodeClick(data) {
  queryParams.value.pageNum = 1;
  let arr = data.id.split(":");
  queryParams.value.entrustingPartyId = arr[0] == "owner" ? arr[1] : undefined;
  queryParams.value.productId = arr[0] == "proud" ? arr[1] : undefined;
  queryParams.value.batchNo = arr[0] == "batchNum" ? arr[1] : undefined;
  getList();
}

//批量发送信息
function toNote(row) {
  console.log(row);
  proxy.$modal.msgWarning("请联系M+科技客服开通短信服务，官网唯一客服电话400-000-7748");
/*  let req = {
    count: row ? 1 : statistics.value.caseNum,
    relation: "本人",
    queryParams: queryParams.value,
    caseIds: row ? [row.id] : caseIds.value,
  };
  if (row) {
    req.queryParams.allQuery = false;
  }
  localStorage.setItem(`/send-note`, JSON.stringify(req));
  store.dispatch("tagsView/delCachedView", { name: "SendNote" });
  router.push(`/note/send-note/operate`);*/
}

//筛选左侧树
watch(assetsName, (val) => {
  proxy.$refs["assetsTreeRef"].filter(val);
});

//获取批次下拉
function BatchList() {
  getBatchNums().then((res) => {
    batchs.value = res.data;
  });
}

//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    entrusts.value = res.data;
  });
}

//获取产品类型下拉
function getProducts() {
  getProductOptions().then((res) => {
    products.value = res.data;
  });
}

//获取户籍地下拉
function CensusRegisters() {
  getCensusRegisters().then((res) => {
    areas.value = res.data;
  });
}
CensusRegisters()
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
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable()
          .then((res) => { })
          .finally(() => {
            queryParams.value.allQuery = true;
          });
      });
    } else {
      nextTick(() => {
        caseList.value?.forEach((item, index) => {
          if (caseIds.value?.includes(item.id)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      })
    }
  }
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0];
    let pageIds = select.map((item) => item.id).filter((item => item));
    //添加选择的数据
    let caseTableIds = caseList.value.map(item => item.id)
    caseIds.value = caseIds.value.filter(item => !caseTableIds.includes(item));
    caseIds.value = [...new Set([...caseIds.value, ...pageIds])];
    single.value = !(caseIds.value?.length > 0);
    if (type === "本页选中" || select?.length > 0) {
      getStaticForQuery();
    } else if (type === "搜索结果全选") {
      getStaticForQuery();
    } else {
      statistics.value = {
        caseNum: 0,
        totalMoney: 0,
      };
    }
  });
});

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
    queryParams.value.allQuery = true;
  } else {
    queryParams.value.allQuery = false;
  }
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
}

function getStaticForQuery() {
  if (timer.value != null) {
    clearTimeout(timer.value);
    timer.value = null;
  }
  loading.value = true
  timer.value = setTimeout(() => {
    StatisticsLoadning.value = true;
    let form = JSON.parse(JSON.stringify(queryParams.value));
    delete form.pageNum;
    delete form.pageSize;
    if (checkedType.value[0] !== "搜索结果全选") {
      form.clientCensusRegister = undefined;
    }
    //生成新参数
    let req = form;
    if (checkedType.value[0] == "本页选中" || caseIds.value?.length > 0) {
      Object.assign(req, { caseIdsStr: caseIds.value.toString() });
    }
    if (checkedType.value[0] === "搜索结果全选") {
      req.caseIdsStr = undefined;
    }
    const reqForm = (checkedType.value[0] == "本页选中" || caseIds.value?.length > 0) ? req : form
    getCaseCount(reqForm).then((res) => {
      statistics.value = res.data;
    }).finally(() => {
      clearTimeout(timer.value);
      timer.value = null;
      loading.value = false
      StatisticsLoadning.value = false;
    });
  }, 500);
}

//表格行能否选择
function checkSelectable() {
  if (queryParams.value.allQuery) {
    return false;
  } else {
    return true;
  }
}

//tab
function tabClick() {
  caseIds.value = [];
  selectedArr.value = []
  nextTick(() => {
    handleQuery();
  });
}

//搜索
function handleQuery() {
  caseIds.value = [];
  selectedArr.value = []
  queryParams.value.pageNum = 1;
  getList();
}

//重置搜索
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    clientName: undefined,
    clientPhone: undefined,
    clientIdNum: undefined,
    clientMoney1: undefined,
    clientMoney2: undefined,
    clientCensusRegister: undefined,
    lastTimeSubmitted: undefined,
    contractNo: undefined,
    allocateCaseState: undefined,
    uid:undefined,
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  caseIds.value = [];
  selectedArr.value = []
  packageNameList.value = []
  clientCensusRegisterOption.value = undefined;
  clientCensusRegisterList.value = [];
  getList();
}

//分配到案件池
function toCaseManage() {
  //assignToCaseManage
  let req = {
    caseIds: undefined,
    queryParams: undefined,
  };
  if (checkedType.value[0] == "本页选中" || checkedType.value[0] == undefined) {
    req.caseIds = caseIds.value;
  } else {
    req.queryParams = JSON.parse(JSON.stringify(queryParams.value));
    req.queryParams.pageNum = undefined;
    req.queryParams.pageSize = undefined;
  }

  proxy.$modal
    .confirm(`确认要将选中的案件分配到案件池吗`)
    .then(function () {
      loading.value = true;
      return assignToCaseManage(req);
    })
    .then(() => {
      proxy.$modal.msgSuccess("操作成功！");
      getList();
    }).catch((err) => {
      loading.value = false;
    });
}

// 导出
function handleDownload() {
  const data = JSON.parse(JSON.stringify(queryParams.value))
  delete data.pageNum
  delete data.pageSize
  if (!queryParams.value.allQuery) {
    data.caseIds = selectedArr.value.map(item => item.id)
  }
  proxy.$refs['downloadPropertyRef'].openDialog(data)

}


//拼接字段
function changeOption() {
   if (clientCensusRegisterList.value?.length > 0) {
    let checkedMap = proxy.$refs['clientCensusRegisterRef'].getCheckedNodes();
    let checkedMapLabel = checkedMap.map(item => item.label)
    let provinceList = clientCensusRegisterList.value.map((item,index) =>{
      let prolabel = ""
      if(checkedMapLabel.includes(item?.[0])){
        prolabel = item?.[0]
      }
      return prolabel
    })
    let clientCensusRegisterFormat = Array.from(new Set(provinceList.filter(item => item?.length > 0))).toString()
    clientCensusRegisterList.value.forEach((item, index) => {
      if(provinceList.includes(item?.[0])){
        return true
      }else{
        let text = "";
          item.forEach((v, h) => {
            text = text + v;
          })
        clientCensusRegisterFormat = clientCensusRegisterFormat + `${index == 0 && clientCensusRegisterFormat.length == 0 ? '' : (text.length > 0?',':'')}${text}`
      }
    })
    queryParams.value.clientCensusRegister = clientCensusRegisterFormat
  } else {
    queryParams.value.clientCensusRegister = undefined;
  }
}

</script>

<style lang="scss" scoped>
.home-style {
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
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

:deep(.hint .el-tooltip__trigger) {
  display: inline-flex;
  align-items: center;
  margin-left: 10px;
}

.hint-item {
  font-size: 18px;
  cursor: pointer;
}

.hint-flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-size: 14px;
}

.info-tip {
  border: unset;
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

:deep(.el-tree-node__label) {
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-icon {
  line-height: 30px;
  vertical-align: middle;
  margin-left: 10px;
  cursor: pointer;
}
</style>
