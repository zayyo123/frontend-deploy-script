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
          @input="(value) => (queryParams.mobile = value.replace(/[^\d]/g, ''))"
          placeholder="请输入检测号码"
          @keyup.enter="antiShake(handleQuery)"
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
        <th class="tb-th" rowspan="2">
          实时检测结果
        </th>
        <th
          class="tb-th"
          v-for="(item, index) in statusList"
          :key="index"
        >{{ item.dictLabel }}</th>
      </tr>
      <tr>
        <td
          class="tb-td"
          v-for="(item, index) in statusList"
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
        prop="strStatus"
        key="strStatus"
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

const statusList = ref([])

const detectionList = ref([
  { code: 0, info: "检测中" },
  { code: 1, info: "检测完成" },
  { code: 2, info: "检测失败" },
])

function getSeletData () {
  getTemplateType("detection_type").then((res) => {
    statusList.value = res.data.map((item) => {
      item.count = 0;
      return item;
    });
    // statusList.value = res.data.map((item) => {
    //   item.count = 0;
    //   return item;
    // });
  })
    .finally(() => {
      getCountList();
    })
}
getSeletData();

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
        for (let i = 0; i < statusList.value.length; ++i) {
          for (let j = 0; j < res.data.length; ++j) {
            if (statusList.value[i].dictValue == res.data[j].status) {
              statusList.value[i].count = res.data[j].count;
            }
          }
        }
      }
    })
    .finally(() => {
      thLoading.value = false;
    })
}

function handleQuery () {
  queryParams.value.pageNum = 1;
  getList();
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
  getSeletData();
}

const forMatterStatus = (row) => {
  let str = ''
  statusList.value.map((item) => {
    if (row.status == 999999) {
      str = row.strStatus
    } else {
      if (item.dictValue == row.status) {
        str = item.dictLabel
      }
    }
  })
  return str || '--'
}
</script>

<style lang="scss" scoped>
.tb-th {
  background-color: rgb(51.2, 126.4, 204);
  color: #fff;
  padding: 10px;
  font-size: 13px;
  border-left: 3px solid #fff;
  width: 100px;
}

.tb-td {
  text-align: center;
  padding: 10px;
  border-left: 3px solid rgb(221.7, 222.6, 224.4);
  border-bottom: 3px solid rgb(221.7, 222.6, 224.4);
  width: 100px;

  &:first-child {
    border-left: 0px;
  }
}
</style>