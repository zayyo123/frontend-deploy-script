<template>
  <el-dialog
    title="电话记录"
    v-model="open"
    width="1000px"
    :before-close="cancel"
    append-to-body
  >
    <el-table :data="dataTable">
      <el-table-column
        label="记录时间"
        prop="createTime"
        key="createTime"
        align="center"
      />
      <el-table-column label="联络人(关系)" align="center">
        <template #default="{ row }">
          {{ `${row.liaison}（${row.relation || "--"}）` }}
        </template>
      </el-table-column>
      <el-table-column
        label="联络方式"
        prop="contactMode"
        key="contactMode"
        align="center"
      />
      <el-table-column
        label="跟进状态"
        prop="followUpState"
        key="followUpState"
        align="center"
      />
      <el-table-column label="跟进记录" prop="urgeState" key="urgeState" align="center" />
      <el-table-column label="沟通内容" align="center">
        <template #default="{ row }">
          <Tooltip :content="row.content" :length="15" />
        </template>
      </el-table-column>
      <el-table-column
        label="承诺还款信息/备注"
        :width="160"
        prop="remarks"
        key="remarks"
        align="center"
      />
      <el-table-column label="催收员" prop="odvName" key="odvName" align="center" />
      <el-table-column label="操作" align="center">
        <template #default="{ row }">
          <el-button type="primary" link @click="edit(row)">编辑</el-button>
          <el-button type="primary" link @click="remove(row)">删除</el-button>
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

    <template #footer>
      <el-button @click="cancel">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { urgeList } from "@/api/risk/urgelog/monitor";
const { proxy } = getCurrentInstance();

const open = ref(false);

const dataTable = ref([]);

const total = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const openDialog = (query) => {
  open.value = true;
  queryParams.value = query;
  getList();
};

const cancel = () => {
  open.value = false;
};

const getList = () => {
  urgeList(queryParams.value).then((res) => {
    dataTable.value = res.rows;
    total.value = res.total;
  });
};

defineExpose({ openDialog });
</script>

<style lang="scss" scoped></style>
