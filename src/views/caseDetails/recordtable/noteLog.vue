<template>
  <el-table :data="dataList" :loading="loading">
    <el-table-column label="发送时间" prop="sendTime" key="sendTime" align="center" :width="180" />
    <el-table-column label="发送人" align="center" key="createdBy" prop="createdBy" :width="100" />
      <el-table-column label="姓名" align="center" key="name" prop="name" :width="100" />
      <el-table-column label="关系" align="center" key="relationship" prop="relationship" :width="80" />
      <el-table-column label="联系人" align="center" key="phoneNumber" prop="phoneNumber" :width="150" />
      <el-table-column label="短信内容" align="left" key="smsContent" prop="smsContent">
      <template #default="{row}">
        <Tooltip :content="row.smsContent" :length="50"/>
        </template>
      </el-table-column>
      <el-table-column label="发送状态" align="center" key="sendStatus" prop="sendStatus" :width="120"
        :formatter="sendStatusFor" show-overflow-tooltip />
      <el-table-column label="回复内容" align="center" key="replyContent" :width="80" prop="replyContent">
      <template #default="{row}">
          <el-popover placement="bottom" :width="550" :ref="`popover-${$index}`" trigger="click">
            <template #reference>
               <el-button @click="showPopover(row)" :disabled="!row.sendNum || row.sendNum == 0" type="text">
                {{ row.sendNum || 0 }}
              </el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column property="replyContent" label="回复内容" />
              <el-table-column width="200" property="recvtime" label="回复时间" />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
  </el-table>
</template>

<script setup>
import { getProce } from "@/api/note/sendLogs";
const { proxy } = getCurrentInstance();
const props = defineProps({
  dataList: {
    type: Array,
    default: [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
const gridData = ref([])

//气泡框展示
function showPopover(row) {
  let req = {
    id: row.id,
  };
  gridData.value = []
  getProce(req)
    .then((res) => {
      gridData.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}

//发送状态
function sendStatusFor(row) {
  return ['发送中', "发送失败", "发送成功"][row.sendStatus]
}
</script>

<style scoped></style>
