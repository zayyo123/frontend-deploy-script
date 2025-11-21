<template>
  <div class="mt20">
    <el-form inline label-width="auto" :model="approveData" :class="{ 'form-h50': !showSearch }">
      <el-form-item label="项目ID">
        <MultiSelect style="width: 320px" v-model="queryParmas.projectId" :options="projectIdList" placeholder="项目ID" />
      </el-form-item>
      <el-form-item prop="projectName" label="项目名称">
        <MultiSelect style="width: 320px" v-model="queryParmas.projectName" :options="projectNameList"
          placeholder="项目名称" />
      </el-form-item>
      <el-form-item label="资产转让方">
        <el-input v-model="approveData.assetTransferor" style="width: 320px" placeholder="请输入资产转让方" />
      </el-form-item>
      <el-form-item label="产品类型">
        <el-input v-model="approveData.productType" style="width: 320px" placeholder="请输入产品类型" />
      </el-form-item>
      <el-form-item label="合同状态">
        <el-input v-model="approveData.contractStatus" style="width: 320px" placeholder="请输入合同状态" />
      </el-form-item>
      <el-form-item label="合同名称">
        <el-input v-model="approveData.contractName" style="width: 320px" placeholder="请输入合同名称" />
      </el-form-item>
      <el-form-item label="合同编号">
        <el-input v-model="approveData.contractNumber" style="width: 320px" placeholder="请输入合同编号" />
      </el-form-item>
      <el-form-item label="合同类型">
        <el-input v-model="approveData.contractType" style="width: 320px" placeholder="请输入合同类型" />
      </el-form-item>
      <el-form-item label="申请人">
        <MultiSelect style="width: 320px" v-model="queryParmas.applicantIdList" placeholder="请选择申请人"
          :options="createByList" />
      </el-form-item>
      <el-form-item label="申请时间">
        <el-input v-model="approveData.applicationTime" style="width: 320px" placeholder="请输入申请时间" />
      </el-form-item>
      <el-form-item label="发起方式">
        <el-input v-model="approveData.initiationMethod" style="width: 320px" placeholder="请输入发起方式" />
      </el-form-item>
      <el-form-item label="印章类型">
        <el-input v-model="approveData.sealType" style="width: 320px" placeholder="请输入印章类型" />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button @click="handleQuery" plain type="primary">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>
    <el-row class="mt20">
      <el-button type="primary" :disabled="!selectedArr.length" @click="handle(null, 0)">通过</el-button>
      <el-button type="warning" :disabled="!selectedArr.length" @click="handle(null, 1)">不通过</el-button>
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
    </el-row>
    <SelectedAll ref="selectedAllRef" :dataList="dataList" :selectedArr="selectedArr" v-model:allQuery="allQuery" />
    <el-tabs v-model="activetab" @tab-change="handleTabChange">
      <el-tab-pane v-for="item in tabList" :key="item.code" :label="item.info" :name="item.code" />
    </el-tabs>
    <el-table ref="multipleTableRef" :data="dataList" v-loading="loading" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="44px" :selectable="selectable" align="right" />
      <el-table-column label="项目ID" v-if="columns[0].visible" align="center" prop="projectId" width="120" />
      <el-table-column label="项目名称" v-if="columns[1].visible" align="center" prop="projectName" width="120" />
      <el-table-column label="资产转让方" v-if="columns[2].visible" align="center" prop="transferor" width="120" />
      <el-table-column label="产品类型" v-if="columns[3].visible" align="center" prop="productType" width="120" />
      <el-table-column label="合同状态" v-if="columns[4].visible" align="center" prop="contractApproveStatus" width="120" />
      <el-table-column label="合同名称" v-if="columns[5].visible" align="center" prop="contractName" width="120" />
      <el-table-column label="合同编号" v-if="columns[6].visible" align="center" prop="contractNumber" width="120" />
      <el-table-column label="合同类型" v-if="columns[7].visible" align="center" prop="contractType" width="120" />
      <el-table-column label="发起方式" v-if="columns[8].visible" align="center" prop="initiatorType" width="120" />
      <el-table-column label="签署份数" v-if="columns[9].visible" align="center" prop="signCount" width="120" />
      <el-table-column label="印章类型" v-if="columns[10].visible" align="center" prop="sealType" width="120" />
      <el-table-column label="申请人" v-if="columns[11].visible" align="center" prop="applicant" width="120" />
      <el-table-column label="申请时间" v-if="columns[12].visible" align="center" prop="applyDate" width="120">
        <template #default="{ row }">
          {{ formatTime(row.applyDate) }}
        </template>
      </el-table-column>
      <el-table-column label="处理状态" v-if="columns[13].visible" align="center" prop="approveStatus" width="120" />
      <el-table-column label="处理人" v-if="columns[14].visible" align="center" prop="reviewer" width="120" />
      <el-table-column label="处理时间" v-if="columns[15].visible" align="center" prop="reviewTime" width="120"> <template
          #default="{ row }">
          {{ formatTime(row.reviewTime) }}
        </template>
      </el-table-column>
      <el-table-column width="180" fixed="right" label="操作" align="center">
        <template #default="{ row }">
          <el-button v-if="row.approveStatus == '待处理' || row.contractApproveStatus == '合同审批中'" type="text"
            @click="handle(row, 0)">通过</el-button>
          <el-button v-if="row.approveStatus == '待处理' || row.contractApproveStatus == '合同审批中'" type="text"
            @click="handle(row, 1)">不通过</el-button>
          <el-button type="text" @click="handleDetails(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParmas.pageNum"
      v-model:limit="queryParmas.pageSize" @pagination="getList" />

    <Pass ref="passRef" @submit="handleSubmit" />
  </div>
</template>

<script setup>
import { getProjectId, getProjectName, getUserInfo } from "@/api/dueDiligence/startNapeList";
import Pass from "../dialog/pass.vue";
import ProjectApproval from "../index.js";
import { formatTime } from "@/utils/common";
import { fillEmptyToDash } from "@/utils";

const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance();
// 创建ProjectApproval实例
const projectApproval = new ProjectApproval();

// 响应式数据，用于模板绑定
const activetab = ref(projectApproval.activetab);
const total = ref(projectApproval.total);
const queryParmas = ref({
  approveCode: "contract",
  ...projectApproval.queryParmas,
});
const approveData = ref(projectApproval.approveData);
const dataList = ref(projectApproval.dataList);
const tabList = ref(projectApproval.tabList);
const selectedArr = ref([]);
const allQuery = ref(false);
const showSearch = ref(false);
const passRef = ref(null);
const projectIdList = ref([]);
const projectNameList = ref([]);
const createByList = ref([]);//申请人


const loading = ref(false);
const propsList = [
  'projectId',
  'projectName',
  'transferor',
  'productType',
  'contractApproveStatus',
  'contractName',
  'contractNumber',
  'contractType',
  'initiatorType',
  'signCount',
  'sealType',
  'applicant',
  'applyDate',
  'approveStatus',
  'reviewer',
  'reviewTime'
];

const columns = ref([
  { key: 0, label: "项目ID", visible: true },
  { key: 1, label: "项目名称", visible: true },
  { key: 2, label: "资产转让方", visible: true },
  { key: 3, label: "产品类型", visible: true },
  { key: 4, label: "合同状态", visible: true },
  { key: 5, label: "合同名称", visible: true },
  { key: 6, label: "合同编号", visible: true },
  { key: 7, label: "合同类型", visible: true },
  { key: 8, label: "发起方式", visible: true },
  { key: 9, label: "签署份数", visible: true },
  { key: 10, label: "印章类型", visible: true },
  { key: 11, label: "申请人", visible: true },
  { key: 12, label: "申请时间", visible: true },
  { key: 13, label: "处理状态", visible: true },
  { key: 14, label: "处理人", visible: true },
  { key: 15, label: "处理时间", visible: true },
]);


// 设置审批代码
projectApproval.queryParmas.approveCode = "contract";

// 模拟数据，可以删除或保留
const mockDataList = ref([]);



const handleQuery = () => {
  projectApproval.queryParmas.pageNum = 1;
  getList();
};

const handle = (row = null, type) => {
  let req = {
    approveCode: "contract",
    allQuery: false,
  };
  if (row !== null) {
    req.approveIds = [row.approveId];
    passRef.value.opendialog(req, type);
  } else {
    if (allQuery.value) {
      req.allQuery = true;
      req.approvePageRequest = JSON.parse(JSON.stringify(approveData.value));
    } else {
      req.approveIds = selectedArr.value.map((item) => item.approveId);
    }
    passRef.value.opendialog(req, type);
  }
};

const handleSubmit = (req) => {
  if (req.type == 0) {
    projectApproval.handleApprove(req).then((res) => {
      if (res.code == 200) {
        proxy.$modal.msgSuccess(res.msg);
        getList();
        passRef.value.close();
      }
    });
  } else {
    projectApproval.handleReject(req).then((res) => {
      if (res.code == 200) {
        proxy.$modal.msgSuccess(res.msg);
        getList();
        passRef.value.close();
      }
    });
  }
};

function handleDetails(row) {
  const rowData = { id: row.id, projectId: row.projectId, approveId: row.approveId }
  const query = {
    path: route.path,
    pageType: "contract",
    progressStatus: 2,
    isDetails: 1,
    activeTab: "2",
    rowData: JSON.stringify(rowData)
  };
  router.push({ path: `/dueDiligence/projectInfo`, query });
}

const selectable = (row) => {
  return projectApproval.selectable(row);
};

const resetQuery = () => {
  loading.value = true;
  projectApproval.resetQuery(({ dataList: newDataList, total: newTotal }) => {
    dataList.value = fillEmptyToDash(newDataList, propsList);
    total.value = newTotal;
    // 重置响应式数据
    queryParmas.value = projectApproval.queryParmas;
    approveData.value = projectApproval.approveData;
    loading.value = false;
  });
};

const getList = () => {
  projectApproval.queryParmas.approveCode = "contract";
  loading.value = true;
  projectApproval
    .getList(({ dataList: newDataList, total: newTotal }) => {
      dataList.value = fillEmptyToDash(newDataList, propsList);
      total.value = newTotal;
    })
    .finally(() => {
      loading.value = false;
    });
};

// 标签页切换处理
const handleTabChange = (tabName) => {
  loading.value = true;
  projectApproval.changeTab(
    tabName,
    ({ dataList: newDataList, total: newTotal }) => {
      dataList.value = fillEmptyToDash(newDataList, propsList);
      total.value = newTotal;
      activetab.value = tabName;
      loading.value = false;
    }
  );
};

const handleSelectionChange = (val) => {
  selectedArr.value = val;
};

// 同步响应式数据到类实例
const syncDataToInstance = () => {
  projectApproval.updateApproveData(approveData.value);
  projectApproval.updateQueryParams(queryParmas.value);
};

// 监听数据变化，同步到类实例
watch(
  approveData,
  () => {
    syncDataToInstance();
  },
  { deep: true }
);

watch(
  queryParmas,
  () => {
    syncDataToInstance();
  },
  { deep: true }
);

function getProjectIdFun() {
  getProjectId()
    .then((res) => {
      projectIdList.value = res.data.map((item) => ({
        value: item,
        label: item,
      }));
    })
    .catch((error) => {
      console.error("获取项目ID失败:", error);
    });
}

function getProjectNameFun() {
  getProjectName()
    .then((res) => {
      projectNameList.value = res.data.map((item) => ({
        value: item,
        label: item,
      }));
    })
    .catch((error) => {
      console.error("获取项目名称失败:", error);
    });
}

// 获取申请人下拉数据
function getUserInfoFun() {
  getUserInfo()
    .then((res) => {
      if (!res.data || !Array.isArray(res.data)) {
        console.error("接口返回数据格式错误:", res.data);
        return;
      }
      console.log("获取用户信息成功:", res.data);
      const userOptions = res.data.map((item) => ({
        value: item.code,
        label: item.info,
      }));
      createByList.value = userOptions;
    })
    .catch((error) => {
      console.error("获取用户信息失败:", error);
    });
}

onMounted(() => {
  // 初始化时使用模拟数据，实际使用时可以调用getList()
  dataList.value = mockDataList.value;
  total.value = mockDataList.value.length;
  getProjectIdFun();
  getProjectNameFun();
  getUserInfoFun()
  // 如果需要真实数据，取消注释下面的代码
  getList();
});
</script>

<style lang="scss" scoped>
.range-scope {
  display: flex;

  span {
    margin: 0 10px;
  }
}

:deep(.el-form-item) {
  margin-bottom: 32px;
}

:deep(.el-form.form-h50) {
  height: 62px;
}
</style>
