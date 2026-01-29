<template>
  <div class="app-container">
    <div class="mb20">
      <el-button type="primary" icon="Plus" @click="handleAdd">添加邮箱</el-button>
    </div>

    <el-table v-loading="loading" :data="dataList" border>
      <el-table-column label="邮箱名称" align="center" prop="emailName" />
      <el-table-column label="邮箱账号" align="center" prop="emailAccount" />
      <el-table-column label="授权码" align="center" prop="authCode" width="150">
        <template #default="{ row }">
          {{ row.authCode ? row.authCode : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="抄送人邮箱号" align="center" prop="ccEmails" min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.ccEmails && row.ccEmails.length > 0">
            {{ Array.isArray(row.ccEmails) ? row.ccEmails.join(', ') : row.ccEmails }}
          </span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="100">
        <template #default="{ row }">
          <el-switch v-model="row.status" :active-value="0" :inactive-value="1" @change="handleStatusChange(row)" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 添加/编辑邮箱弹框 -->
    <AddEditDialog ref="addEditDialogRef" @refresh="getList" />
  </div>
</template>

<script setup name="MailSetting">
import { getMailList, updateMail, deleteMail } from '@/api/mail/mailSetting';
import AddEditDialog from "./dialog/addEditDialog.vue";

const { proxy } = getCurrentInstance();

const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const addEditDialogRef = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

// 获取列表
function getList() {
  loading.value = true;
  getMailList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

// 添加
function handleAdd() {
  addEditDialogRef.value.open();
}

// 编辑
function handleEdit(row) {
  addEditDialogRef.value.open(row);
}

// 删除
function handleDelete(row) {
  proxy.$modal
    .confirm(`是否确认删除该邮箱?删除后无法恢复！`)
    .then(() => {
      deleteMail(row.id).then(() => {
        proxy.$modal.msgSuccess("删除成功");
        getList();
      });
    })
    .catch(() => { });
}

// 状态切换
function handleStatusChange(row) {
  const status = row.status === 0 ? "启用" : "禁用";
  proxy.$modal
    .confirm(`确认要${status}"${row.emailName}"邮箱吗?`)
    .then(() => {
      updateMail({ id: row.id, status: row.status }).then(() => {
        proxy.$modal.msgSuccess(`${status}成功`);
      });
    })
    .catch(() => {
      row.status = row.status === 0 ? 1 : 0;
    });
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 20px;
}
</style>
