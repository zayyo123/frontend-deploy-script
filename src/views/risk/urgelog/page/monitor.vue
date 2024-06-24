<template>
  <div style="height: calc(100vh - 203px); overflow: auto">
    <el-form
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="102px"
    >
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select
          v-model="queryParams.outsourcingTeamId"
          placeholder="请选择机构名称"
          @visible-change="getTeamOptions"
          :loading="selectloading"
          multiple
          collapse-tags
          clearable
          style="width: 240px"
        >
          <el-option
            v-for="item in teamOptions"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入案件ID"
          clearable
          style="width: 240px"
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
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
      <el-form-item label="委案批次号" prop="entrustingCaseBatchNum">
        <el-select
          v-model="queryParams.entrustingCaseBatchNum"
          placeholder="请输入或选择委案批次号"
          clearable
          filterable
          :reserve-keyword="false"
          :loading="selectloading"
          @focus="BatchList"
          style="width: 240px"
        >
          <el-option
            v-for="item in batchOptions"
            :key="item.info"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="产品类型" prop="productIdArr">
        <el-select
          v-model="queryParams.productIdArr"
          placeholder="请选择产品类型"
          @visible-change="getproductOptions"
          :loading="selectloading"
          clearable
          multiple
          collapse-tags
          style="width: 240px"
        >
          <el-option-group
            v-for="group in productOptions"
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
      <el-form-item label="催收员" prop="odvName">
        <el-input
          v-model="queryParams.odvName"
          placeholder="请输入催收员"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >搜索</el-button
      >
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <el-row class="mb8 h32">
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
        :types="[1, 2, 3]"
      />
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column
        label="案件ID"
        align="center"
        key="caseId"
        prop="caseId"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="产品类型"
        align="center"
        key="productName"
        prop="productName"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="机构名称"
        align="center"
        key="outsourcingTeamName"
        prop="outsourcingTeamName"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="姓名"
        align="center"
        key="clientName"
        prop="clientName"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="手机号码"
        align="center"
        key="clientPhone"
        prop="clientPhone"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="催收员"
        align="center"
        key="odvName"
        prop="odvName"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="跟进状态"
        align="center"
        key="followUpState"
        prop="followUpState"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="催收状态"
        align="center"
        key="urgeState"
        prop="urgeState"
        v-if="columns[7].visible"
      />
      <el-table-column label="操作" fixed="right">
        <template #default="{ row }">
          <el-button
            type="primary"
            v-hasPermi="['risk:urgelog:details']"
            link
            @click="openUrgeDetails(row)"
            >催记详情</el-button
          >
          <el-button
            type="primary"
            v-hasPermi="['risk:urgelog:phone']"
            link
            @click="phoneDetails(row)"
            >电话记录</el-button
          >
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

    <el-dialog title="催记详情" v-model="openDetail" width="1000px" append-to-body>
      <el-table :data="urgeDetail.list">
        <el-table-column label="催记时间" prop="createTime" align="center" />
        <el-table-column label="联络人（关系）" prop="liaison" align="center">
          <template #default="{ row }">
            {{ `${row.liaison}（${row.relation || "--"}）` }}
          </template>
        </el-table-column>
        <el-table-column label="联络方式" prop="contactMode" align="center" />
        <el-table-column label="跟进状态" prop="followUpState" align="center" />
        <el-table-column label="催收状态" prop="urgeState" align="center" />
        <el-table-column label="沟通内容" prop="content" align="center">
          <template #default="{ row }">
            <Tooltip :content="row.content" :length="15" />
          </template>
        </el-table-column>
        <el-table-column label="承诺还款信息/备注" prop="remarks" align="center" />
        <el-table-column label="催收员" prop="odvName" align="center" />
        <el-table-column label="操作">
          <template #default="{ row }">
            <el-button type="primary" link @click="edit(row)">编辑</el-button>
            <el-button type="primary" link @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="urgeDetail.total > 0"
        :total="urgeDetail.total"
        v-model:page="urgeDetail.query.pageNum"
        v-model:limit="urgeDetail.query.pageSize"
        @pagination="getUrgeList"
      />
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="openDetail = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑催记 -->
    <handleUrgeVue ref="handleUrgeRef" @getList="getUrgeList" />

    <!-- 电话记录弹窗 -->
    <phoneRecordVue ref="phoneRecordRef" />
  </div>
</template>

<script setup>
import handleUrgeVue from "./monitor/handleUrge.vue";
import phoneRecordVue from "./monitor/dialog/phoneRecord.vue";
import { getTeamTree, getTeamTreeOptions } from "@/api/team/team";
import { getEntrustingCaseBatchNums } from "@/api/assets/casemanage";
import { assetOwnerTree } from "@/api/assets/assetside";
import { monitorList, urgeList, deletedUrgeMonitor } from "@/api/risk/urgelog/monitor";
const { proxy } = getCurrentInstance();

const showSearch = ref(false);
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    outsourcingTeamId: undefined,
    caseId: undefined,
    clientName: undefined,
    entrustingCaseBatchNum: undefined,
    productIdArr: undefined,
    odvName: undefined,
  },
});

const { queryParams } = toRefs(data);

const selectloading = ref(false);
const teamOptions = ref([]);
const batchOptions = ref([]);
const productOptions = ref([]);

const columns = ref([
  { key: 0, label: `案件ID`, visible: true },
  { key: 1, label: `产品类型`, visible: true },
  { key: 2, label: `机构名称`, visible: true },
  { key: 3, label: `姓名`, visible: true },
  { key: 4, label: `手机号码`, visible: true },
  { key: 5, label: `催收员`, visible: true },
  { key: 6, label: `跟进状态`, visible: true },
  { key: 7, label: `催收状态`, visible: true },
]);

//催记详情
const openDetail = ref(false);
const urgeDetail = ref({
  total: 0,
  query: {
    caseId: undefined,
    pageNum: 1,
    pageSize: 10,
  },
  list: [],
});

//获取列表
function getList() {
  loading.value = true;
  let query = JSON.parse(JSON.stringify(queryParams.value));
  for (const key in query) {
    if (key == "productIdArr" && query[key].length) {
      var arr = [];
      query[key].map((item) => {
        arr.push(item.split(":")[1]);
      });
      query[key] = String(arr);
    }
    if (key === "outsourcingTeamId" && query[key].length) {
      query[key] = String(query[key]);
    }
    if (Array.isArray(query[key]) && !query[key].length) {
      query[key] = undefined;
    }
  }
  query.teamLevelType = "催收类";
  monitorList(query)
    .then((res) => {
      loading.value = false;
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//编辑催记
function edit(row) {
  proxy.$refs["handleUrgeRef"].opendialog(row);
}

//删除催记
function remove(row) {
  proxy.$modal
    .confirm("是否确认删除该条催记数据！？")
    .then(function () {
      loading.value = true;
      return deletedUrgeMonitor({ id: row.id });
    })
    .then(() => {
      proxy.$modal.msgSuccess("删除成功");
      getUrgeList();
    })
    .catch(() => {
      loading.value = false;
    });
}

//获取机构名称
function getTeamOptions(val) {
  if (!val) return;
  selectloading.value = true;
  getTeamTreeOptions()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => {
      selectloading.value = false;
    });
}

//获取批次号
function BatchList() {
  getEntrustingCaseBatchNums()
    .then((res) => {
      batchOptions.value = res.data;
    })
    .finally(() => {
      selectloading.value = false;
    });
}

//获取产品类型
function getproductOptions(val) {
  if (!val) return;
  selectloading.value = true;
  assetOwnerTree()
    .then((res) => {
      productOptions.value = res.data;
    })
    .finally(() => {
      selectloading.value = false;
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
    outsourcingTeamId: undefined,
    caseId: undefined,
    clientName: undefined,
    entrustingCaseBatchNum: undefined,
    productIdArr: undefined,
    odvName: undefined,
  };
  getList();
}

//获取催记详情列表
function getUrgeList() {
  urgeList(urgeDetail.value.query).then((res) => {
    urgeDetail.value.total = res.total;
    urgeDetail.value.list = res.rows;
    loading.value = false;
  });
}

//打开催记详情
function openUrgeDetails(row) {
  urgeDetail.value.query.pageNum = 1;
  urgeDetail.value.query.caseId = row.caseId;
  urgeDetail.value.query.urgeTpye = "1";
  urgeList(urgeDetail.value.query).then((res) => {
    urgeDetail.value.total = res.total;
    urgeDetail.value.list = res.rows;
    openDetail.value = true;
  });
}

// 打开电话记录
const phoneDetails = (row) => {
  const req = {
    pageNum: 1,
    caseId: row.caseId,
    urgeTpye: "0",
  };
  proxy.$refs["phoneRecordRef"].openDialog(req);
};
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
