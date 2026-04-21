<template>
  <div>
    <el-table :data="tableList" max-height="450">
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
        prop="exclusiveAccountEncryption"
        key="exclusiveAccountEncryption"
        align="center"
      >
      </el-table-column>
      <el-table-column
        label="操作"
        prop="operation"
        key="operation"
        align="center"
      >
        <template #default="{ row }">
          <el-button type="primary" link size="mini" @click="setLink(row)"
            >复制</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script setup>
import { getExclusiveAccountApi } from "@/api/details/details";
const { proxy } = getCurrentInstance();
const props = defineProps({
  caseId: { type: String },
});

const tableList = ref([]);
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

onMounted(() => {
  getExclusiveAccountApi(props.caseId).then((res) => {
    tableList.value = [res.data] || [];
  });
});
</script>