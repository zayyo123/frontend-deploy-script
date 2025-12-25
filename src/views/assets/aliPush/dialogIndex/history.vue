<template>
  <el-drawer
    title="推送历史"
    v-model="open"
    size="900px"
    :before-close="cancel"
    append-to-body
    direction="rtl"
  >
    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="操作" prop="operation" align="center" />
      <el-table-column label="创建时间" prop="createTime" align="center" />
      <el-table-column
        label="备注"
        prop="remark"
        align="center"
        show-overflow-tooltip
      />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="form.pageNum"
      v-model:limit="form.pageSize"
      @pagination="historyList"
    />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { selectExternalPushHistoryList } from "@/api/assets/casemanage.js";
const { proxy } = getCurrentInstance();
const open = ref(false);
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);

const form = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: undefined,
});

//打开弹窗
function opendialog(id) {
  form.value.caseId = id;
  open.value = true;
  historyList();
}

//获取列表
function historyList() {
  loading.value = true;
  selectExternalPushHistoryList(form.value)
    .then((res) => {
      total.value = res.total;
      dataList.value = res.rows;
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}

//关闭弹框
function cancel() {
  open.value = false;
  form.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
  };
  dataList.value = [];
}

defineExpose({
  opendialog,
});
</script>

<style scoped></style>
