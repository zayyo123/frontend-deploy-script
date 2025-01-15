<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="102px"
    >
      <el-form-item
        label="检测号码"
        prop="mobile"
      >
        <el-input
          style="width: 300px;"
          v-model="queryParams.mobile"
          placeholder="请输入检测号码"
        />
      </el-form-item>
      <el-form-item
        label="检测结果"
        prop="strStatus"
      >
        <el-select
          v-model="statusData"
          style="width: 300px;"
          multiple
          clearable
          collapse-tags
          collapse-tags-tooltip
          filterable
        >
          <el-option
            v-for="item in statusList"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="状态"
        prop=""
      >
        <el-select
          v-model="detectionData"
          style="width: 300px;"
          multiple
          clearable
          collapse-tags
          collapse-tags-tooltip
          filterable
        >
          <el-option
            v-for="item in detectionList"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          @click="antiShake(handleQuery)"
        >查询</el-button>
        <el-button @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <table
      class="mt20"
      cellpadding="0"
      cellspacing="0"
      width="100%"
      v-loading="thLoading"
    >
      <tr>
        <th class="tb-th">
          实时检测结果
        </th>
        <th
          class="tb-th"
          v-for="(item, index) in thData"
          :key="index"
        >{{ item.info }}</th>
      </tr>
      <tr>
        <td class="tb-td"></td>
        <td
          class="tb-td"
          v-for="(item, index) in thData"
          :key="index"
        >{{ item.count }}
        </td>
      </tr>
    </table>

    <el-table
      class="mt20"
      :data="dataList"
      v-loading="loading"
    >
      <el-table-column
        label="批次名称"
        prop="batchName"
        key="batchName"
        align="center"
      />
      <el-table-column
        label="检测号码"
        prop="mobile"
        key="mobile"
        align="center"
      />
      <el-table-column
        label="检测结果"
        prop="status"
        key="status"
        :formatter="forMatterStatus"
        align="center"
      />
      <el-table-column
        label="状态"
        prop="detectionStatus"
        key="detectionStatus"
        :formatter="(row) => ['检测中','检测完成','检测失败'][row.detectionStatus]"
        align="center"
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

<script setup name="DetectionSum">
import { selectListDetails, selectCount } from "@/api/risk/numberDetection";
import { getTemplateType } from "@/api/system/dict/type";
const { proxy } = getCurrentInstance();

const route = useRoute();

import { checkPermi } from "@/utils/permission";

const dataList = ref([]);
const listCount = ref([]);
const total = ref(0);
const loading = ref(false);
const thLoading = ref(false);

const detectionData = ref([]);
const statusData = ref([]);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10
});

const thData = ref([
  { count: 0, info: "正常" },
  { count: 0, info: "空号" },
  { count: 0, info: "通话中" },
  { count: 0, info: "不在网（空号）" },
  { count: 0, info: "关机" },
  { count: 0, info: "在网但不可用" },
  { count: 0, info: "停机" },
  { count: 0, info: "未知" },
  { count: 0, info: "服务器异常" },
  { count: 0, info: "不存在的号码" },
])

const statusList = ref([])

const detectionList = ref([
  { code: 0, info: "检测中" },
  { code: 1, info: "检测完成" },
  { code: 2, info: "检测失败" },
])

function getSeletData () {
  getTemplateType("detection_type").then((res) => {
    statusList.value = res.data;
    if (statusList.value.length > 0) {
      changeStatistics()
    }
  })
}
getSeletData();

// 处理统计字段文字
function changeStatistics () {
  const filterArr = [
    { count: 0, info: "正常" },
    { count: 0, info: "空号" },
    { count: 0, info: "通话中" },
    { count: 0, info: "不在网（空号）" },
    { count: 0, info: "关机" },
    { count: 0, info: "在网但不可用" },
    { count: 0, info: "停机" },
    { count: 0, info: "未知" },
    { count: 0, info: "服务器异常" },
    { count: 0, info: "不存在的号码" },
  ]
  thData.value = filterArr.filter(item1 => statusList.value.some(item2 => item2.dictLabel.includes(item1.info)))
}

function getList () {
  queryParams.value.status = statusData.value.length > 0 ? statusData.value.join(",") : undefined;
  queryParams.value.detectionStatus = detectionData.value.length > 0 ? detectionData.value.join(",") : undefined;
  let req = JSON.parse(JSON.stringify(queryParams.value))
  req.batchId = route.params.id;
  loading.value = true;
  selectListDetails(req).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  })
    .finally(() => {
      loading.value = false;
    })
}
getList();

function getCountList () {
  queryParams.value.status = statusData.value.length > 0 ? statusData.value.join(",") : undefined;
  queryParams.value.detectionStatus = detectionData.value.length > 0 ? detectionData.value.join(",") : undefined;
  let req = JSON.parse(JSON.stringify(queryParams.value))
  req.batchId = route.params.id;
  thLoading.value = true;
  selectCount(req)
    .then((res) => {
      if (res.data.length > 0) {
        for (let i = 0; i < thData.value.length; ++i) {
          for (let j = 0; j < res.data.length; ++j) {
            if (thData.value[i].info.includes(res.data[j].status)) {
              thData.value[i].count = res.data[j].count;
            }
          }
        }
      }
    })
    .finally(() => {
      thLoading.value = false;
    })
}
getCountList();

function handleQuery () {
  queryParams.value.pageNum = 1;
  getList();
  getCountList();
  getSeletData();
}

function resetQuery () {
  proxy.$refs['queryRef'].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10
  }
  statusData.value = [];
  detectionData.value = [];
  getList();
  getCountList();
  getSeletData();
}

const forMatterStatus = (row) => {
  let list = {
    1: "正常",
    2: "空号",
    3: "通话中",
    4: "不在网（空号）",
    5: "关机",
    7: "在网但不可用",
    13: "停机",
    10: "未知",
    9: "服务器异常",
    12: "不存在的号码",
  }

  return list[row.status] || '--'
}
</script>

<style lang="scss" scoped>
.tb-th {
  background-color: rgb(51.2, 126.4, 204);
  color: #fff;
  padding: 10px;
  font-size: 13px;
  border-left: 3px solid #fff;
}

.tb-td {
  text-align: center;
  padding: 10px;
  border-left: 3px solid rgb(221.7, 222.6, 224.4);
  border-bottom: 3px solid rgb(221.7, 222.6, 224.4);

  &:first-child {
    border-left: 0px;
  }
}
</style>