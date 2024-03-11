<template>
  <div class="app-container">
    <el-form
      class="form-content h-auto"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="102px"
    >
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入案件ID"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="调诉阶段" prop="mediateStage">
        <el-select
          v-model="queryParams.mediateStage"
          placeholder="请选择调诉阶段"
          clearable
          filterable
          style="width: 240px"
        >
          <el-option
            v-for="item in mediateStageList"
            :key="item.code"
            :value="item.code"
            :label="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="保全阶段" prop="saveStage">
        <el-select
          v-model="queryParams.saveStage"
          placeholder="请选择保全阶段"
          clearable
          filterable
          style="width: 240px"
        >
          <el-option
            v-for="item in saveStageList"
            :key="item.code"
            :value="item.code"
            :label="item.value"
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
    <div class="mt10 mb10">
      <el-button
        type="primary"
        :disabled="ids.length == 0"
        plain
        @click="handleDownload()"
        >批量导出</el-button
      >
    </div>
    <el-table
      v-loading="loading"
      class="mb10 mt10"
      ref="multipleTableRef"
      :data="caseList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="50"
        align="center"
      />
      <el-table-column
        label="案件ID"
        align="center"
        key="caseId"
        prop="caseId"
        :width="getWidth('caseId', caseList)"
      >
        <template #default="scope">
          <div class="df-center">
            <router-link
              class="text-primary"
              :to="`/assets/caseManage-details/caseDetails/${scope.row.caseId}`"
            >
              {{ scope.row.caseId }}</router-link
            >
            <caseLabel
              class="ml5"
              v-if="scope.row.labelAsset"
              :code="scope.row.labelAsset"
            />
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="案件状态"
        align="center"
        key="caseStatus"
        prop="caseStatus"
      />
      <el-table-column
        label="借款人"
        align="center"
        key="clientName"
        prop="clientName"
        show-overflow-tooltip
      />
      <el-table-column
        label="调诉阶段"
        align="center"
        key="mediateStage"
        prop="mediateStage"
        show-overflow-tooltip
      />
      <el-table-column
        label="保全阶段"
        align="center"
        key="saveStage"
        prop="saveStage"
        show-overflow-tooltip
      />
      <el-table-column label="保全内容" prop="createTime" key="createTime" align="center">
        <template #default="scope">
          <div
            v-for="(item, index) in JSON?.parse(scope.row?.mediateContent)"
            :key="index"
          >
            <div>
              <span>{{ item.fieldName }}:</span>
              <span class="ml10">{{ item[item.receiveParam] }}</span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        show-overflow-tooltip
        label="机构"
        align="center"
        key="createName"
        prop="createName"
      />
      <el-table-column
        show-overflow-tooltip
        label="最后一次操作人员"
        align="center"
        key="updateBy"
        prop="updateBy"
      />
      <el-table-column
        label="最近一次跟进时间"
        align="center"
        key="latestFollowUpTime"
        prop="latestFollowUpTime"
        width="160px"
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

<script setup name="LawsuitCase">
import { checkPermi } from "@/utils/permission";
import { getLawOption, getLawList } from "@/api/case/urgeCase";
const { proxy } = getCurrentInstance();
//表格数据
const caseList = ref([]);
const loading = ref(false);
const total = ref(0);
//查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: undefined,
  mediateStage: undefined,
  saveStage: undefined,
});
const ids = ref([]);
const mediateStageList = ref([]);
const saveStageList = ref([]);
// //获取列表数据
function getList() {
  loading.value = true;
  getLawList(queryParams.value)
    .then((res) => {
      caseList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .then(() => {
      loading.value = false;
    });
}
getList();
//动态设置宽度
function getWidth(key, list) {
  //获取指定列
  let arr = list.map((item) => {
    return item[key];
  });
  let max_width = getMaxLength(arr);
  return max_width + 80 + "px";
}
//获取最长的内容
function getMaxLength(arr) {
  return arr.reduce((acc, item) => {
    if (item) {
      let calcLen = getTextWidth(item);
      if (acc < calcLen) {
        acc = calcLen;
      }
    }
    return acc;
  }, 0);
}
// 计算内容所占宽度
function getTextWidth(str) {
  let width = 0;
  let html = document.createElement("span");
  html.innerText = str;
  html.className = "getTextWidth";
  document.querySelector("body").appendChild(html);
  width = document.querySelector(".getTextWidth").offsetWidth;
  document.querySelector(".getTextWidth").remove();
  return width;
}
//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//选择列表
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.caseId);
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    mediateStage: undefined,
    saveStage: undefined,
  };
  handleQuery();
}

// 导出
function handleDownload() {
  const reqForm = { ids: ids.value };
  proxy.downloadforjson(
    "/caseManage/lawsuit/case/export",
    reqForm,
    `保全案件_${+new Date()}.xlsx`
  );
}
</script>

<style lang="scss" scoped>
.total-money {
  font-size: 14px;

  .initial-follow-up {
    color: rgb(64, 158, 255);
  }

  .num-color {
    color: red;
  }
}

.df-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
