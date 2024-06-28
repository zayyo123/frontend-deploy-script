<template>
  <div class="app-container">
    <el-form inline :model="queryParams" ref="queryRef" label-width="90px">
      <el-form-item label="签章类型" prop="classifyLabel">
        <el-select
          v-model="classifyLabel"
          @change="changePackageName"
          style="width: 240px"
          clearable
          filterable
          multiple
          placeholder="请选择模板类型"
        >
          <el-option
            v-for="item in classifyList"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="签章时间" prop="signTime" style="font-weight: 700">
        <el-date-picker
          v-model="queryParams.signTime"
          style="width: 240px"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="是否成功" prop="result">
        <el-select
          v-model="queryParams.result"
          clearable
          filterable
          style="width: 240px"
          placeholder="请输入状态"
        >
          <el-option label="失败" value="0" />
          <el-option label="成功" value="1" />
          <el-option label="全部" value="-1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>
    <el-button
      type="primary"
      class="mb10"
      v-hasPermi="['signature:signatureLog:export']"
      @click="downloadTheLogs"
      >导出</el-button
    >
    <div class="mb10" style="color: #606266; font-size: 14px; font-weight: 700">
      <span> 注：默认展示本月数据！</span>
    </div>
    <div class="table-area">
      <el-table v-loading="loading" lazy ref="multipleTableRef" :data="dataList">
        <el-table-column
          v-if="columns[0].visible"
          width="100"
          align="center"
          label="序号"
          prop="id"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[1].visible"
          align="center"
          label="签章ID"
          prop="signId"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[2].visible"
          align="center"
          label="调用次数"
          prop="invokeNum"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[3].visible"
          align="center"
          label="签章类型"
          prop="classifyLabelName"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[4].visible"
          align="center"
          label="是否成功"
          prop="result"
          :formatter="importStatusFor"
        />
        <el-table-column
          show-overflow-tooltip
          v-if="columns[5].visible"
          align="center"
          label="签章时间"
          :formatter="formatDate"
          prop="signTime"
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
  </div>
</template>
<script setup name="signatureLog">
import { formatTime } from "@/utils/common";
import { selectList } from "@/api/system/signatureLog";
import { getTemplateType } from "@/api/system/dict/type.js";
const { proxy } = getCurrentInstance();
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
  },
});
const rangFields = ["signTime"]; //范围字段
const dataList = ref([]);
const loading = ref(false);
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
const classifyList = ref([]);
const classifyLabel = ref([]);

// 获取数据
function getList() {
  loading.value = true;
  let reqForm = JSON.parse(
    JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields))
  );
  if (reqForm.signTime1 && reqForm.signTime2) {
    reqForm.signTime1 = `${reqForm.signTime1} 00:00:00`;
    reqForm.signTime2 = `${reqForm.signTime2} 23:59:59`;
  }
  if (reqForm.result == -1) {
    delete reqForm.result;
  }
  selectList(reqForm).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
    loading.value = false;
  });
}
getList();

//获取分类数据
function getClassify() {
  classifyList.value = [];
  getTemplateType("model_type").then((res) => {
    classifyList.value = res.data;
  });
}
getClassify();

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
  };
  classifyLabel.value = [];
  getList();
}

// 状态
function statusFor(row) {
  return { "-1": "失败", 1: "成功" }[row.status];
}

// 时间
function formatDate(row) {
  return formatTime(row.signTime);
}

// 导入状态
function importStatusFor(row) {
  return ["失败", "成功"][row.result];
}

// 模版数据转化
function changePackageName() {
  queryParams.value.classifyLabel = classifyLabel.value?.toString();
}
// 下载日志
function downloadTheLogs() {
  let reqForm = JSON.parse(
    JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields))
  );
  if (reqForm.signTime1 && reqForm.signTime2) {
    reqForm.signTime1 = `${reqForm.signTime1} 00:00:00`;
    reqForm.signTime2 = `${reqForm.signTime2} 23:59:59`;
  }
  if (reqForm.result == -1) {
    delete reqForm.result;
  }
  let currentDate = new Date().getTime();
  //下载模板
  proxy.download("/sign/signLog/sign_log/export", reqForm, `签章日志${currentDate}.xlsx`);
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
