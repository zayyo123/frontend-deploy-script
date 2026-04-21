<template>
  <div>
    <el-table :data="dataList" max-height="450">
      <el-table-column
        label="开户行名称"
        prop="bankName"
        key="bankName"
        align="center"
      />
      <el-table-column
        label="账户名称"
        prop="accountName"
        key="accountName"
        align="center"
      />
      <el-table-column
        label="还款账户"
        prop="accountEncryption"
        key="accountEncryption"
        align="center"
      >
      </el-table-column>
      <el-table-column
        label="操作"
        prop="operation"
        key="operation"
        align="center"
      >
        <template #default="scope">
          <el-button type="primary" link size="mini" @click="setLink(scope.row)"
            >复制</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script setup>
defineProps({ dataList: { type: Array } });
const { proxy } = getCurrentInstance();
//点击复制
function setLink(row) {
  proxy.copyUrl(
    `姓名：${row.clientName}\n` +
      `身份证：${row.clientIdNum}\n` +
      `开户行：${row.bankName}\n` +
      `账户名称：${row.accountName}\n` +
      `专属还款账户：${row.exclusiveAccount}\n` +
      `还款时请备注：${row.remark}`
  );
  proxy.$modal.msgSuccess("复制成功！");
}
</script>