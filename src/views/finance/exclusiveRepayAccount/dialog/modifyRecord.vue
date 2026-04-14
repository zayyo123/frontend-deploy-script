<template>
  <el-dialog
    title="修改记录"
    v-model="open"
    width="900px"
    :before-close="cancel"
    append-to-body
  >
    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="修改时间" align="center" prop="modifyTime" />
      <el-table-column label="操作人" align="center" prop="operatorName" />
      <el-table-column label="修改前账户" align="center" prop="accountBefore" show-overflow-tooltip />
      <el-table-column label="修改后账户" align="center" prop="accountAfter" show-overflow-tooltip />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { getModifyRecordApi } from "@/api/finance/exclusiveRepayAccount";

const { proxy } = getCurrentInstance();
const loading = ref(false);
const open = ref(false);
const dataList = ref([]);
const total = ref(0);

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  caseExAcctId: undefined,
});

function getList() {
  loading.value = true;
  getModifyRecordApi(queryParams)
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      dataList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}

function opendialog(row) {
  open.value = true;
  queryParams.caseExAcctId = row.id;
  queryParams.pageNum = 1;
  queryParams.pageSize = 10;
  getList();
}

function cancel() {
  open.value = false;
  dataList.value = [];
  total.value = 0;
}

defineExpose({
  opendialog,
});
</script>

<style lang="scss" scoped></style>
