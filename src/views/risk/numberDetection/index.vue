<template>
  <div class="app-container">
    <el-form
      class="form-content h-50"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="102px"
    >
      <el-form-item
        label="批次名称"
        prop="batchName"
      >
        <el-input
          style="width: 300px;"
          v-model="queryParams.batchName"
          placeholder="请输入批次名称"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          @click="antiShake(handleQuery)"
        >查询</el-button>
        <el-button @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="mt20">
      <!-- <el-button
        type="primary"
        v-if="checkPermi(['risk:numberDetection:index:number'])"
        @click="changeImport"
      >号码检测</el-button> -->
      <el-button
        type="primary"
        @click="changeImport"
      >号码检测</el-button>
      <span class="ml10">点击下载
        <el-button
          class="ml10 mr10"
          type="text"
          @click="proxy.downloadforjson('/caseManage/numberDetectionBatch/exportTemplate', {}, `号码检测模板${ + new Date() }.xlsx`)"
        >号码检测
        </el-button>模板</span>
    </div>

    <el-table
      class="mt20"
      :data="dataList"
      v-loading="loading"
    >
      <el-table-column
        label="ID"
        prop="id"
        key="id"
        align="center"
      />
      <el-table-column
        label="批次名称"
        prop="batchName"
        key="batchName"
        align="center"
      />
      <el-table-column
        label="号码数量"
        prop="num"
        key="num"
        align="center"
      />
      <el-table-column
        label="状态"
        prop="status"
        key="status"
        :formatter="formatterStatus"
        align="center"
      />
      <el-table-column
        label="导入时间"
        prop="importTime"
        key="importTime"
        align="center"
      />
      <el-table-column
        label="操作"
        align="center"
        fixed="right"
      >
        <template #default="{ row }">
          <!-- <el-button
            v-if="checkPermi(['risk:numberDetection:index:sum']) && row.detectionStatus == 1"
            type="text"
            @click="router.push(`/risk/detectionSum/${row.id}`)"
          >检测结果</el-button>
          <el-button
            v-if="checkPermi(['risk:numberDetection:index:export']) && row.detectionStatus == 1"
            type="text"
            @click="watchSumFile(row)"
          >结果导出</el-button>
          <el-button
            v-if="checkPermi(['risk:numberDetection:index:remove'])"
            type="text"
            @click="removeData(row)"
          >删除</el-button> -->
          <el-button
            type="text"
            @click="router.push(`/risk/detectionSum/${row.id}`)"
          >检测结果</el-button>
          <el-button
            type="text"
            @click="watchSumFile(row)"
          >
            结果导出
          </el-button>
          <el-button
            type="text"
            @click="removeData(row)"
          >删除</el-button>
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

    <!-- 号码检测 -->
    <detectionDialogVue
      ref="detectionDialogVueRef"
      @getList="getList"
    />
  </div>
</template>

<script setup>
import { selectList, exportFile, deleteData } from "@/api/risk/numberDetection"
import detectionDialogVue from "./dialog/detectionDialog.vue";
const { proxy } = getCurrentInstance();

const router = useRouter();

import { checkPermi } from "@/utils/permission";

const dataList = ref([]);
const total = ref(0);
const loading = ref(false);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10
});

function getList () {
  loading.value = true;
  selectList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    })
}
getList();

const changeImport = () => {
  proxy.$refs["detectionDialogVueRef"].openDialog();
}

const watchSumFile = (row) => {
  proxy.$modal.loading("正在下载中....");
  let req = JSON.parse(JSON.stringify(row))
  exportFile({ ...req, batchId: req.id })
    .then((res) => {
      fetch(res.msg, {
        method: "get",
        mode: "cors",
      })
        .then((response) => response.blob())
        .then((res) => {
          const url = URL.createObjectURL(res)
          //word文档为msword,pdf文档为pdf
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", `检测结果导出(${req.batchName})${+new Date()}.xlsx`);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
        })
        .catch((error) => {
          window.open(res.msg);
        })
        .finally(() => {
          proxy.$modal.closeLoading();
        })
    })
}

const removeData = (row) => {
  proxy.$modal.confirm("是否确认删除！").then(() => {
    deleteData(row).then(() => {
      proxy.$modal.msgSuccess("删除成功！");
      getList();
    })
  })
}

const formatterStatus = (row) => {
  let stateList = {
    1: "检测中",
    2: "检测完成",
    3: "失败",
  }
  return stateList[row.status] || "--"
}

function handleQuery () {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery () {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10
  }
  proxy.$refs['queryRef'].resetFields();
  getList();
}
</script>

<style lang="scss" scoped>
</style>