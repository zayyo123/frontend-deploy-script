<template>
  <div>
    <!-- <el-row class="mt10 mb8">
      <el-button
        type="primary"
        plain
        icon="Plus"
        v-if="checkPermi(['system:stage:mediation:add'])"
        @click="addStage()"
        >新增阶段</el-button
      >
    </el-row> -->
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="ID" prop="id" key="id" align="center" />
      <el-table-column label="阶段名称" prop="stageName" key="stageName" align="center" />
      <el-table-column label="排序" prop="sortNum" key="sortNum" align="center" />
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
import { getStageList } from "@/api/system/stage";
const { proxy } = getCurrentInstance();
const router = useRouter();
//表格属性
const loading = ref(false);
const total = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    disposeWay: "1",
  },
});
const { queryParams } = toRefs(data);

//表格数据
const dataList = ref([]);
//查询参数
function getList() {
  loading.value = true;
  getStageList(queryParams.value)
    .then((res) => {
      total.value = res.total;
      dataList.value = res.rows;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//设置表单
function handleSet(row) {
  router.push({
    path: `/system/mediation-data/index/${row.id}`,
    query: {
      disposeWay: queryParams.value.disposeWay,
    },
  });
}
</script>

<style></style>
