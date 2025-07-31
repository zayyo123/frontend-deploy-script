<template>
  <div class='app-container'>
    <el-form
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="坐席账号" prop="sipNumber">
        <el-input
          v-model="queryParams.sipNumber"
          placeholder="请输入"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="机构名称" prop="teamName">
        <el-input
          v-model="queryParams.teamName"
          placeholder="请输入"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="入网企业" prop="companyName">
        <el-input
          v-model="queryParams.companyName"
          placeholder="请输入"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="绑定状态" prop="bindStatus">
        <el-select
          v-model="queryParams.bindStatus"
          placeholder="请选择"
          clearable
          style="width: 240px"
        >
          <el-option label="全部" value="全部" />
          <el-option label="未绑定" value="0" />
          <el-option label="已绑定" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="姓名" prop="odvName">
        <el-input
          v-model="queryParams.odvName"
          placeholder="请输入"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="绑定时间" prop="bindTime" style="width: 308px">
        <el-date-picker
          v-model="queryParams.bindTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <el-row class="mb10">
      <el-button
        v-hasPermi="['seat:list:datasync']"
        plain
        type="primary"
        @click="handleDataSync"
        >数据同步</el-button
      >
      <div class="top-right-btn">
        <el-button
          v-hasPermi="['seat:list:export']"
          plain
          icon="Download"
          @click="downloadSeats"
          >导出</el-button
        >
      </div>
    </el-row>

    <el-row class="h32 mb8">
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
        :types="[1, 2, 3]"
      />
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column
        label="坐席账号"
        align="center"
        key="sipNumber"
        prop="sipNumber"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="机构名称"
        align="center"
        key="teamName"
        prop="teamName"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="姓名"
        align="center"
        key="odvName"
        prop="odvName"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="绑定状态"
        align="center"
        key="bindStatus"
        prop="bindStatus"
        :formatter="bindStatusChange"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="入网企业"
        align="center"
        key="companyName"
        prop="companyName"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="绑定时间"
        align="center"
        key="bindTime"
        prop="bindTime"
        v-if="columns[5].visible"
      />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="SeatList">
import { sipList, sipDataSync } from '@/api/seat/seatlist'

const { proxy } = getCurrentInstance();

const showSearch = ref(false);
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    sipNumber: undefined,
    teamName: undefined,
    companyName: undefined,
    bindStatus: undefined,
    odvName: undefined,
    bindTime: [],
  },
});

const { queryParams } = toRefs(data);
const handledForm = ref({}); //处理后的搜索条件
const rangFields = ["bindTime"]

const columns = ref([
  { key: 0, label: `坐席账号`, visible: true },
  { key: 1, label: `机构名称`, visible: true },
  { key: 2, label: `姓名`, visible: true },
  { key: 3, label: `绑定状态`, visible: true },
  { key: 4, label: `入网企业`, visible: true },
  { key: 5, label: `绑定时间`, visible: true }
]);

//获取列表
function getList() {
  loading.value = true;
  let form = proxy.addFieldsRange(queryParams.value, rangFields)
  form.bindStatus = form.bindStatus == '全部' ? undefined : form.bindStatus
  handledForm.value = JSON.parse(JSON.stringify(form));
  delete handledForm.value.pageNum
  delete handledForm.value.pageSize
  sipList(form)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList()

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
    sipNumber: undefined,
    teamName: undefined,
    companyName: undefined,
    bindStatus: undefined,
    odvName: undefined,
    bindTime: [],
  };
  getList();
}

//数据同步
function handleDataSync() {
  sipDataSync().then(res => {
    proxy.$modal.msgSuccess('数据已同步！')
    handleQuery()
  })
}

//导出
function downloadSeats() {
  proxy.download(
    "caseManage/call/sip/export",
    {...handledForm.value},
    `坐席列表_${(new Date()).getTime()}.xlsx`
  ).catch(err => {
    console.log(err)
  });
}

//绑定状态转换
function bindStatusChange(row) {
  return ['未绑定','已绑定'][row.bindStatus] || '--'
}
</script>

<style scoped>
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