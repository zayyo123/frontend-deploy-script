<template>
  <div class="app-container">
    <el-form
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      inline
      label-width="100px"
    >
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入案件ID"
          clearable
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="UID" prop="uid">
        <el-input
          type="text"
          v-model="queryParams.uid"
          placeholder="请输入UID"
          clearable
          style="width: 240px"
          @input="(value) => (queryParams.uid = value.replace(/[^a-zA-Z0-9]/g, ''))"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="手机号码" prop="clientPhoneNum">
        <el-input
          v-model="queryParams.clientPhoneNum"
          placeholder="请输入手机号码"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdNum">
        <el-input
          v-model="queryParams.clientIdNum"
          placeholder="请输入证件号码"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="来电号码" prop="callNum">
        <el-input
          v-model="queryParams.callNum"
          placeholder="请输入来电号码"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="处置人员" prop="odvName">
        <el-input
          v-model="queryParams.odvName"
          placeholder="请输入处置人员"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select
          v-model="queryParams.outsourcingTeamId"
          placeholder="请选择机构名称"
          @visible-change="getTeamOptions"
          :loading="selectloading"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 240px"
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
              :value="item.id"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="发起时间" prop="createTime" style="width: 338px">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="问题类型" prop="questionType">
        <el-select
          v-model="queryParams.questionType"
          placeholder="请输入或选择问题类型"
          clearable
          filterable
          :reserve-keyword="false"
          :loading="selectloading"
          @visible-change="getQuestionOptions"
          style="width: 240px"
        >
          <el-option
            v-for="item in questionOptions"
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
    <div class="operation-revealing-area">
      <el-row style="display: flex">
        <el-button @click="handleDownload()" :disabled="selectedArr.length == 0"
          >导出</el-button
        >
        <SelectedAll
          class="ml20"
          :selectedArr="selectedArr"
          :dataList="dataList"
          :cusTableRef="proxy.$refs['multipleTableRef']"
          v-model:allQuery="allQuery"
        />
      </el-row>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      />
    </div>
    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabClick">
      <el-tab-pane
        v-for="item in tabsOptions"
        :key="item.code"
        :label="item.info"
        :name="item.code"
      ></el-tab-pane>
    </el-tabs>
    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      class="multiple-table"
      :data="dataList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="selectable"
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
        label="案件ID"
        align="center"
        key="caseId"
        prop="caseId"
        v-if="columns[1].visible"
      >
        <template #default="{ row }">
          <router-link
            class="text-primary"
            :to="`/service/workorder-detail/caseDetails/${row.caseId}`"
            >{{ row.caseId }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        label="UID"
        align="center"
        key="uid"
        prop="uid"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="问题类型"
        align="center"
        key="questionType"
        prop="questionType"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="工单发起人"
        align="center"
        key="createBy"
        prop="createBy"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="来电号码"
        align="center"
        key="callNumber"
        prop="callNumber"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="姓名"
        align="center"
        key="clientName"
        prop="clientName"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="机构名称"
        align="center"
        key="outsourcingTeamName"
        prop="outsourcingTeamName"
        v-if="columns[7].visible"
      />
      <el-table-column
        label="处置人员"
        align="center"
        key="odvName"
        prop="odvName"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="发起时间"
        align="center"
        key="createTime"
        prop="createTime"
        v-if="columns[9].visible"
      />
      <el-table-column
        label="最后处理时间"
        align="center"
        key="processingTime"
        prop="processingTime"
        v-if="columns[10].visible"
      />
      <el-table-column
        label="状态"
        align="center"
        key="orderStatus"
        prop="orderStatus"
        v-if="columns[11].visible"
      >
        <template #default="{ row }">
          <el-button
            type="primary"
            v-if="checkPermi(['service:workorder:status'])"
            link
            @click="toDetail(row.id)"
            >{{ orderStatusChange(row.orderStatusCode) }}
          </el-button>
          <span v-else>{{ orderStatusChange(row.orderStatusCode) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="240px">
        <template #default="{ row }">
          <el-button
            type="primary"
            v-if="row.orderStatusCode != 1"
            v-hasPermi="['service:workorder:deal']"
            link
            @click="handleOrder(row)"
            >工单处理
          </el-button>
          <el-button
            type="primary"
            link
            v-hasPermi="['service:workorder:delete']"
            @click="removeOrder(row.id)"
            >删除工单
          </el-button>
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
    <!-- 再次发起工单 -->
    <el-dialog
      title="发起工单"
      v-model="open"
      :before-close="cancel"
      :modal="false"
      append-to-body
    >
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="问题内容" prop="questionContent">
          <el-input
            type="textarea"
            v-model="form.questionContent"
            show-word-limit
            maxlength="300"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="submit"
            >确 定</el-button
          >
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 处理工单 -->
    <dealWorkOrder ref="dealWorkOrderRef" @getData="getList" />
  </div>
</template>

<script setup name="Workorder">
import dealWorkOrder from "./dialogC/dealWorkOrder.vue";
import { getTeamTree } from "@/api/team/team";
import {
  getWoStatuses,
  workorderList,
  getQuestionType,
  delWorkOrder,
  againWorkOrder,
} from "@/api/service/workorder";

const { proxy } = getCurrentInstance();
const router = useRouter();
import { checkPermi } from "@/utils/permission";
const selectedArr = ref([]);
const allQuery = ref(false);
const showSearch = ref(false);
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    uid: undefined,
    createTime: [],
    caseId: undefined,
    clientName: undefined,
    outsourcingTeamId: undefined,
    questionType: undefined,
  },
  form: {},
  rules: {},
});
const open = ref(false);
const subloading = ref(false);
const { queryParams, form, rules } = toRefs(data);
const rangFields = ["createTime"];

const selectloading = ref(false);
const teamOptions = ref([]);
const questionOptions = ref([]);

const tabsOptions = ref([]);
const activeTab = ref(null);

const columns = ref([
  { key: 0, label: `ID`, visible: true },
  { key: 1, label: `案件ID`, visible: true },
  { key: 2, label: `UID`, visible: true },
  { key: 3, label: `问题类型`, visible: true },
  { key: 4, label: `工单发起人`, visible: true },
  { key: 5, label: `来电号码`, visible: true },
  { key: 6, label: `姓名`, visible: true },
  { key: 7, label: `机构名称`, visible: true },
  { key: 8, label: `处置人员`, visible: true },
  { key: 9, label: `发起时间`, visible: true },
  { key: 10, label: `处理时间`, visible: true },
  { key: 11, label: `状态`, visible: true },
]);
//获取列表
function getList() {
  loading.value = true;
  queryParams.value.orderStatusCode =
    activeTab.value == "全部" ? undefined : activeTab.value;
  let form = proxy.addFieldsRange(queryParams.value, rangFields);
  if (form.outsourcingTeamId && form.outsourcingTeamId != "") {
    form.outsourcingTeamId = form.outsourcingTeamId.split(":")[1];
  }
  workorderList(form)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

//状态tab
getWoStatuses().then((res) => {
  tabsOptions.value = res.data;
  activeTab.value = res.data[0].code;
  tabsOptions.value.push({ code: "全部", info: "全部" });
  getList();
});

//获取机构名称
function getTeamOptions(val) {
  if (val) {
    selectloading.value = true;
    getTeamTree()
      .then((res) => {
        teamOptions.value = res.data;
      })
      .finally(() => {
        selectloading.value = false;
      });
  }
}

//获取问题下拉
function getQuestionOptions(val) {
  if (val) {
    selectloading.value = true;
    getQuestionType()
      .then((res) => {
        questionOptions.value = res.data;
      })
      .finally(() => {
        selectloading.value = false;
      });
  }
}

// 选择列表数据
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

function tabClick() {
  nextTick(() => {
    handleQuery();
  });
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    uid: undefined,
    caseId: undefined,
    clientName: undefined,
    outsourcingTeamId: undefined,
    createTime: [],
    questionType: undefined,
  };
  getList();
}

//工单详情
function toDetail(id) {
  router.push({ path: `/service/workorder-detail/orderDetail/${id}` });
}

// 导出
function handleDownload() {
  const reqForm = allQuery.value
    ? getReqParams()
    : { ids: selectedArr.value.map((item) => item.id) };
  proxy.downloadforjson(
    "/caseManage/case/workorder/exportWorOrder",
    reqForm,
    `我的工单_${+new Date()}.xlsx`
  );
}

function getReqParams() {
  const reqForm = JSON.parse(
    JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields))
  );
  if (queryParams.value.createTime?.length > 0) {
    reqForm.createTime1 = `${reqForm.createTime1} 00:00:00`;
    reqForm.createTime2 = `${reqForm.createTime2} 23:59:59`;
  }
  reqForm.orderStatusCode = activeTab.value == "全部" ? undefined : activeTab.value;
  if (reqForm.outsourcingTeamId && reqForm.outsourcingTeamId != "") {
    reqForm.outsourcingTeamId = reqForm.outsourcingTeamId.split(":")[1];
  }
  return reqForm;
}

//工单状态转换
function orderStatusChange(status) {
  if (status === null) {
    return "";
  }
  let str = "";
  for (let i = 0; i < tabsOptions.value.length; i++) {
    const item = tabsOptions.value[i];
    if (status == item.code) {
      str = item.info;
      break;
    }
  }
  return str;
}

//再次发起
function againStart(row) {
  reset();
  form.value.parentId = row.id;
  open.value = true;
}

//工单处理
function handleOrder(row) {
  proxy.$refs.dealWorkOrderRef.opendialog(row.id);
}

//删除工单
function removeOrder(id) {
  proxy.$modal
    .confirm(`删除后将永久删除该工单且无法恢复，是否确认？`)
    .then(() => {
      loading.value = true;
      return delWorkOrder(id);
    })
    .then(() => {
      proxy.$modal.msgSuccess("删除成功");
      getList();
    })
    .catch(() => {
      loading.value = false;
    });
}

//重置表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    questionContent: undefined,
  };
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//提交
function submit() {
  subloading.value = true;
  againWorkOrder(form.value)
    .then(() => {
      proxy.$modal.msgSuccess("操作成功！");
      getList();
      cancel();
    })
    .finally(() => {
      subloading.value = false;
    });
}
function selectable() {
  return !allQuery.value;
}
</script>

<style lang="scss" scoped>
.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
</style>
