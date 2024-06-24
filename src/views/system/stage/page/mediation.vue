<template>
  <div>
    <el-row class="mt10 mb8">
      <el-button
        type="primary"
        plain
        icon="Plus"
        v-if="checkPermi(['system:stage:mediation:add'])"
        @click="addStage()"
        >新增阶段</el-button
      >
    </el-row>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="ID" prop="id" key="id" align="center" />
      <el-table-column label="阶段名称" prop="stageName" key="stageName" align="center" />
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
      <el-table-column label="状态" prop="status" key="status" align="center">
        <template #default="{ row }">
          <span>{{ row.status == 0 ? "启用" : "禁用" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button
            type="primary"
            v-if="checkPermi(['system:stage:mediation:setForm'])"
            link
            @click="handleSet(scope.row)"
            >设置表单</el-button
          >
          <el-button
            type="primary"
            v-if="checkPermi(['system:stage:mediation:edit'])"
            link
            @click="addStage(scope.row)"
            >修改</el-button
          >
          <el-button
            type="primary"
            v-if="checkPermi(['system:stage:mediation:delete'])"
            link
            @click="delDate(scope.row)"
            >删除</el-button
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

    <!-- 新增阶段 -->
    <addStageVue ref="addStageVueRef" @getList="getList" />
  </div>
</template>

<script setup name="Field">
import { checkPermi } from "@/utils/permission";
import addStageVue from "../dialog/addStage";
import { sortStage, getStageList, removeStage } from "@/api/system/stage";
const { proxy } = getCurrentInstance();
const router = useRouter();
//表格属性
const loading = ref(false);
const total = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    disposeWay: 2,
  },
});
const { queryParams } = toRefs(data);
// 前一页最后一条数据
const beforeData = ref(undefined);
// 下一页第一条数据
const afterData = ref(undefined);
//表格数据
const dataList = ref([]);
//查询参数
getList();
function getList() {
  loading.value = true;
  getStageList(queryParams.value)
    .then((res) => {
      loading.value = false;
      total.value = res.data.total;
      dataList.value = res.data.list;
      beforeData.value = res.data.before;
      afterData.value = res.data.after;
    })
    .catch(() => {
      loading.value = false;
    });
}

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

//新增阶段
function addStage(row) {
  const reqForm = row ? JSON.parse(JSON.stringify(row)) : undefined;
  const sortNum = row ? row.sortNum : total.value;
  proxy.$refs["addStageVueRef"].opendialog(
    reqForm,
    queryParams.value.disposeWay,
    sortNum
  );
}

//设置表单
function handleSet(row) {
  router.push({
    path: `/system/mediation-data/index/${row.id}`,
    query: {
      disposeWay: queryParams.value.disposeWay || 2,
    },
  });
}

//删除阶段
function delDate(row) {
  let req = {
    id: row.id,
  };
  proxy.$modal
    .confirm("此操作将删除该阶段, 是否继续?")
    .then(function () {
      loading.value = true;
      return removeStage(req);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("操作成功！");
    })
    .catch((err) => {
      loading.value = false;
    });
}
</script>

<style></style>
