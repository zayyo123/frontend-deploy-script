<template>
    <div>
        <el-table :data="dataList" max-height="450">
            <el-table-column label="开户行名称" prop="bankName" key="bankName" align="center" />
            <el-table-column label="账户名称" prop="accountName" key="accountName" align="center" />
            <el-table-column label="开户账户" prop="accountNumber" key="accountNumber" align="center">
                <template #default="{ row }">
                    {{ row.accountNumber }} <span class="ml10" @click="setLink(row.accountNumber)">
                        <img src="@/assets/icons/svg/copy-other.svg" /></span>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>
<script setup>
defineProps({ dataList: { type: Array } })
const { proxy } = getCurrentInstance();
//点击复制
function setLink(text) {
    proxy.copyUrl(text);
    proxy.$modal.msgSuccess("复制成功！");
}

</script>