<template>
  <div class="mt10 mb10">
    <el-button
      type="primary"
      plain
      @click="importLog()"
      v-hasPermi="['finance:historyReply:import']"
      >导入还款记录</el-button
    >
    <el-button
      class="ml10"
      type="primary"
      link
      @click="downTpl()"
      v-hasPermi="['finance:historyReply:download']"
      >点击下载导入还款记录模板</el-button
    >
  </div>
  <div class="mt20 mb10" style="color: #666; font-size: 15px">
    注：导入的数据为历史还款记录，仅做展示；
  </div>
  <el-table class="mt10" v-loading="loading" :data="dataList">
    <el-table-column
      label="文件名称"
      align="center"
      key="oldName"
      prop="oldName"
      show-overflow-tooltip
    />
    <el-table-column
      label="导入数量"
      align="center"
      key="number"
      prop="number"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        {{ proxy.formatAmountWithComma(row.number || 0) }}
      </template>
    </el-table-column>
    <el-table-column
      label="操作时间"
      align="center"
      key="operationTime"
      prop="operationTime"
      show-overflow-tooltip
    />
    <el-table-column
      label="操作人"
      align="center"
      key="operationBy"
      prop="operationBy"
      show-overflow-tooltip
    />
    <el-table-column
      label="源文件"
      align="center"
      key="fileUrl"
      prop="fileUrl"
      show-overflow-tooltip
    >
      <template #default="scope">
        <el-button
          type="primary"
          link
          @click="downSourceFile(scope.row.fileUrl)"
          v-hasPermi="['finance:historyReply:source']"
          >下载</el-button
        >
      </template>
    </el-table-column>
    <el-table-column
      label="状态"
      align="center"
      key="state"
      prop="state"
      :formatter="stateFor"
      show-overflow-tooltip
    >
      <template #default="scope">
        <el-tooltip placement="top" v-if="scope.row.state == 2">
          <template #content>
            <p style="max-width: 300px">{{ scope.row.failureReason }}</p>
          </template>
          <div>
            <el-button type="primary" link>{{ stateFor(scope.row) }}</el-button>
          </div>
        </el-tooltip>
        <span v-else>{{ stateFor(scope.row) }}</span>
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
  <!-- 上传文件 -->
  <importLogVue ref="importLogVueRef" @getList="getList" />
</template>

<script setup name="ReplyTab">
import importLogVue from "./../dialog/importLog.vue";
import { selectCollectionFile } from "@/api/finance/historyReply";
//全局属性
const { proxy } = getCurrentInstance();
//查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);

//获取列表
function getList() {
  loading.value = true;
  selectCollectionFile(queryParams.value)
    .then((res) => {
      loading.value = false;
      dataList.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

//下载源文件
function downSourceFile(url) {
  if (!url || url == "") {
    proxy.$modal.msgWarning("源文件不存在，请联系管理员～");
    return false;
  }
  window.open(url);
}

//状态改变
function stateFor(row) {
  console.log(row);
  return ["导入中", "导入成功", "导入失败"][row.state];
}

//下载导入还款记录
function downTpl() {
  proxy.download("/caseManage/collectionFile/export", {}, `tpl_导入还款记录模板.xlsx`);
}

//导入还款记录
function importLog() {
  proxy.$refs["importLogVueRef"].opendialog();
}
</script>

<style></style>
