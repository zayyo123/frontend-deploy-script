<template>
  <div class="app-container">
    <el-form inline :model="queryParams" ref="queryRef" label-width="90px">
      <el-form-item label="ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          style="width: 240px"
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="借款人" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          style="width: 240px"
          placeholder="请输入借款人"
        />
      </el-form-item>
      <el-form-item label="手机号码" prop="clientPhone">
        <el-input
          v-model="queryParams.clientPhone"
          style="width: 240px"
          placeholder="请输入手机号码"
        />
      </el-form-item>
      <el-form-item label="身份证" prop="idNum">
        <el-input
          v-model="queryParams.idNum"
          style="width: 240px"
          placeholder="请输入身份证"
        />
      </el-form-item>
      <el-form-item label="调用接口" prop="reqUrl">
        <el-select
          v-model="queryParams.reqUrl"
          clearable
          filterable
          style="width: 240px"
          placeholder="请输入请求接口"
        >
          <el-option
            v-for="(item, index) in reqOption"
            :key="index"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="报送状态" prop="status">
        <el-select
          v-model="queryParams.status"
          clearable
          filterable
          style="width: 240px"
          placeholder="请输入状态"
        >
          <el-option label="失败" value="-1" />
          <el-option label="成功" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="报送时间" prop="reqTime">
        <el-date-picker
          v-model="queryParams.reqTime"
          style="width: 240px"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="operation-area mb20">
      <right-toolbar
        :columns="columns"
        @queryTable="getList"
        :types="[2, 3]"
      ></right-toolbar>
    </div>
    <div class="table-area">
      <!--   @selection-change="handleSelectionChange" -->
      <el-table v-loading="loading" lazy ref="multipleTableRef" :data="dataList">
        <!-- <el-table-column type="selection" width="30" align="right" /> -->
        <el-table-column
          show-overflow-tooltip
          v-if="columns[0].visible"
          width="100"
          align="center"
          label="案件ID"
          prop="caseId"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[1].visible"
          align="center"
          label="借款人"
          prop="clientName"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[2].visible"
          align="center"
          label="手机号码"
          prop="clientPhone"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[3].visible"
          align="center"
          label="身份证类型"
          prop="idType"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[4].visible"
          align="center"
          label="身份证"
          prop="idNum"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[5].visible"
          align="center"
          label="调用接口"
          prop="reqUrl"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[6].visible"
          align="center"
          label="报送状态"
          prop="status"
          :formatter="statusFor"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[7].visible"
          align="center"
          label="报送时间"
          :formatter="formatDate"
          prop="reqTime"
        />
        <el-table-column label="操作">
          <template #default="{ row }">
            <div>
              <el-button type="text" @click="handleQueryDetail(row)">查看详情</el-button>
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
    </div>
    <detailDialog ref="detailDialogRef" />
  </div>
</template>
<script setup name="CreditReport">
import { formatTime } from "@/utils/common";
import {
  getCreditInvestigationList,
  getReqUrlList,
} from "@/api/creditInvestigation/creditReport";
import detailDialog from "./dialog/detail";
const { proxy } = getCurrentInstance();
const rangfiles = ["reqTime"];
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    clientName: undefined,
    clientPhone: undefined,
    idNum: undefined,
    reqUrl: undefined,
    status: undefined,
    reqTime: undefined,
  },
});
const dataList = ref([]);
const reqOption = ref([]); // 请求接口下拉
const ids = ref([]);
const total = ref(0);
const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "姓名", visible: true },
  { key: 2, label: "手机号码", visible: true },
  { key: 3, label: "身份证类型", visible: true },
  { key: 4, label: "身份证", visible: true },
  { key: 5, label: "请求接口", visible: true },
  { key: 6, label: "请求状态", visible: true },
  { key: 7, label: "请求时间", visible: true },
]);
const { queryParams } = toRefs(data);

// 获取数据
function getList() {
  const reqForm = JSON.parse(JSON.stringify(queryParams.value));
  if (reqForm.reqTime && reqForm.reqTime.length > 0) {
    reqForm.starTime = `${reqForm.reqTime[0]} 00:00:00`;
    reqForm.endTime = `${reqForm.reqTime[1]} 23:59:59`;
  }
  delete reqForm.reqTime;
  getCreditInvestigationList(reqForm).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  });
}
getList();

// 获取请求接口下拉
getReqOption();
function getReqOption() {
  getReqUrlList().then((res) => {
    reqOption.value = res.data;
  });
}

// 表格选择数据
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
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
    clientName: undefined,
    clientPhone: undefined,
    idNum: undefined,
    reqUrl: undefined,
    status: undefined,
    reqTime: undefined,
  };
  getList();
}
// 查看详情
function handleQueryDetail(row) {
  proxy.$refs["detailDialogRef"].openDialog(row);
}

// 状态
function statusFor(row) {
  return { "-1": "失败", 1: "成功" }[row.status];
}
// 时间
function formatDate(row) {
  return formatTime(row.reqTime);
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

.operation-area {
  position: relative;

  .top-right-btn {
    bottom: 0;
  }
}
</style>
