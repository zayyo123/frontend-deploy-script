<template>
  <div class="app-container">
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="ID" prop="id" key="id" align="center" />
      <el-table-column
        label="一级阶段名称"
        prop="stageName"
        key="stageName"
        align="center"
      />
      <el-table-column
        label="二级阶段名称"
        prop="stageTwoName"
        key="stageTwoName"
        align="center"
      />
      <el-table-column label="排序" prop="sortNum" key="sortNum" align="center">
        <template #default="{ row, $index }">
          <el-tooltip content="上移" placement="top">
            <el-button
              type="text"
              icon="Top"
              :disabled="row.sortNum == 0"
              @click="moveUp(row, $index)"
            />
          </el-tooltip>
          <el-tooltip content="下移" placement="top">
            <el-button
              type="text"
              :disabled="row.sortNum == total - 1"
              @click="moveDown(row, $index)"
              icon="Bottom"
            />
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        prop="createTime"
        key="createTime"
        align="center"
      />
      <el-table-column label="状态" align="center">
        <template #default="{ row }">
          <span>{{ ["启用", "禁用"][row.status] }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template #default="{ row }">
          <el-button
            type="text"
            @click="handleSet(row)"
            v-if="checkPermi(['system:stage:lawsuit:setForm'])"
            >设置表单</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList()"
    />
  </div>
</template>

<script setup name="Field">
import { sortStage, getStageList, removeStage } from "@/api/system/stage";
const { proxy } = getCurrentInstance();

import { checkPermi } from "@/utils/permission";

const dataList = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  disposeWay: "2",
});
const total = ref(0);
const loading = ref(false);

// 前一页最后一条数据
const beforeData = ref(undefined);
// 下一页第一条数据
const afterData = ref(undefined);

function getList() {
  loading.value = true;
  getStageList(queryParams.value)
    .then((res) => {
      total.value = res.data.total;
      dataList.value = res.data.list;
      beforeData.value = res.data.before;
      afterData.value = res.data.after;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

const handleSet = () => {};

//上移
function moveUp(row, index) {
  const listData = JSON.parse(JSON.stringify(dataList.value));
  if (index == 0) {
    const curSortNum = row.sortNum;
    const newSortNum = beforeData.value.info;
    beforeData.value.info = curSortNum;
    listData[index].sortNum = newSortNum;
  } else {
    const curSortNum = row.sortNum;
    const newSortNum = dataList.value[index - 1].sortNum;
    listData[index - 1].sortNum = curSortNum;
    listData[index].sortNum = newSortNum;
  }
  nextTick(() => {
    resetSort(listData);
  });
}

//下移
function moveDown(row, index) {
  const listData = JSON.parse(JSON.stringify(dataList.value));
  if (index == dataList.value.length - 1) {
    const curSortNum = row.sortNum;
    const newSortNum = afterData.value.info;
    afterData.value.info = curSortNum;
    listData[index].sortNum = newSortNum;
  } else {
    const curSortNum = dataList.value[index].sortNum;
    const newSortNum = dataList.value[index + 1].sortNum;
    listData[index].sortNum = newSortNum;
    listData[index + 1].sortNum = curSortNum;
  }
  nextTick(() => {
    resetSort(listData);
  });
}

//重新排序
function resetSort(listData) {
  afterData.value &&
    listData.push({ id: afterData.value.code, sortNum: afterData.value.info });
  beforeData.value &&
    listData.push({ id: beforeData.value.code, sortNum: beforeData.value.info });
  sortStage(listData).then((res) => {
    proxy.$modal.msgSuccess("操作成功！");
    getList();
  });
}
</script>

<style lang="scss" scoped></style>
