<template>
  <div>
    <el-form class="form-content mt20" :model="queryParams" ref="queryRef" :inline="true">
      <el-form-item label="导入时间" style="width: 308px">
        <el-date-picker
          v-model="queryParams.importTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="导入批次号" prop="importBatchNum">
        <el-input
          v-model="queryParams.importBatchNum"
          placeholder="请输入导入批次号"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select
          v-model="packageNameList"
          placeholder="请输入或选择资产包名称"
          clearable
          filterable
          :reserve-keyword="false"
          multiple
          collapse-tags
          collapse-tags-tooltip
          @change="changePackageName"
          style="width: 240px"
        >
          <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="压缩包文件名" prop="originalFilename">
        <el-input
          v-model="queryParams.originalFilename"
          placeholder="请输入压缩包文件名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="导入状态" prop="importStart">
        <el-select
          v-model="queryParams.importStart"
          placeholder="请输入或选择"
          clearable
          filterable
          :reserve-keyword="false"
          @focus="getstatesArr"
          style="width: 240px"
        >
          <el-option v-for="item in statesArr" :key="item.code" :label="item.info" :value="item.code" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row class="mb8">
      <el-col :span="1.5">
        <div class="hint-flex" style="height: 32px">
          <el-tooltip class="hint" effect="light" placement="bottom-start">
            <div>
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <el-icon class="info-tip-icon" :size="16"><warning-filled /></el-icon>
                <div>
                  <p>
                    以文件形式导入的数据，在导入后进行导入进度跟踪（对导入的大量数据系统需要一定时间处理，如有问题请联系官方客服）
                  </p>
                </div>
              </div>
            </template>
          </el-tooltip>
        </div>
      </el-col>
      <right-toolbar @queryTable="getList" :columns="columns" :types="[2, 3]" />
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="ID" prop="id" key="id" width="120" align="center" v-if="columns[0].visible" />
      <el-table-column
        label="导入批次号"
        prop="importBatchNum"
        key="importBatchNum"
        align="center"
        width="180px"
        show-overflow-tooltip
        v-if="columns[1].visible"
      />
      <el-table-column
        label="压缩包文件名"
        prop="originalFilename"
        key="originalFilename"
        align="center"
        show-overflow-tooltip
        v-if="columns[2].visible"
      />
      <el-table-column
        label="资产包名称"
        prop="packageName"
        key="packageName"
        align="center"
        show-overflow-tooltip
        v-if="columns[3].visible">
        <template #default="{ row }">
          {{ row.packageName || "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="导入类型"
        prop="importTypeInfo"
        key="importTypeInfo"
        align="center"
        v-if="columns[4].visible">
        <template #default="{ row }">
          {{ row.importTypeInfo || formatImportType(row.importType) }}
        </template>
      </el-table-column>
      <el-table-column
        label="导入方式"
        prop="importMethod"
        key="importMethod"
        align="center"
        width="100"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="成功数量"
        prop="successNumber"
        key="successNumber"
        align="center"
        width="120"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="转让方"
        prop="ownerName"
        key="ownerName"
        align="center"
        show-overflow-tooltip
        v-if="columns[7].visible">
        <template #default="{ row }">
          {{ row.ownerName || row.ownerNames || "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="产品名称"
        prop="productName"
        key="productName"
        align="center"
        show-overflow-tooltip
        v-if="columns[8].visible">
        <template #default="{ row }">
          {{ row.productName || row.productNames || "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="产品类型"
        prop="productType"
        key="productType"
        align="center"
        show-overflow-tooltip
        v-if="columns[9].visible">
        <template #default="{ row }">
          {{ row.productType || "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="操作人"
        prop="operatorName"
        key="operatorName"
        align="center"
        width="100"
        show-overflow-tooltip
        v-if="columns[10].visible"
      />
      <el-table-column
        label="导入时间"
        prop="importTime"
        key="importTime"
        align="center"
        width="160"
        v-if="columns[11].visible"
      />
      <el-table-column
        label="导入状态"
        prop="importStartInfo"
        key="importStartInfo"
        align="center"
        width="100"
        v-if="columns[12].visible">
        <template #default="{ row }">
          {{ row.importStartInfo || "--" }}
        </template>
      </el-table-column>
      <el-table-column label="描述及原因" width="200px" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.sourceFileUrl"
            type="primary"
            link
            @click="downSourceFile(row.sourceFileUrl)"
          >
            源文件下载
          </el-button>
          <el-button
            v-if="row.failFileUrl"
            type="primary"
            link
            @click="downFailFile(row.failFileUrl)"
          >
            失败下载
          </el-button>
          <span v-if="!row.failFileUrl && row.failMsg">{{ row.failMsg }}</span>
          <span v-if="!row.sourceFileUrl && !row.failFileUrl && !row.failMsg">--</span>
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
  </div>
</template>

<script setup>
import { getImportState, imArchiveList } from "@/api/assets/importLog";
import { getPackName } from "@/api/assets/asset/asset";

const route = useRoute();
const { proxy } = getCurrentInstance();

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const total = ref(0);
const loading = ref(false);
const dataList = ref([]);
const statesArr = ref([]);
const backList = ref([]);
const packageNameList = ref([]);
const importTypeMap = {
  0: "导入案件",
  1: "更新案件",
  2: "重新导案",
  3: "联系人",
  4: "催记",
  5: "还款计划",
  6: "批量删除",
  7: "批量停催",
  8: "批量留案",
  9: "批量退案",
};
const columns = ref([
  { key: 0, label: "ID", visible: true },
  { key: 1, label: "导入批次号", visible: true },
  { key: 2, label: "压缩包文件名", visible: true },
  { key: 3, label: "资产包名称", visible: true },
  { key: 4, label: "导入类型", visible: true },
  { key: 5, label: "导入方式", visible: true },
  { key: 6, label: "成功数量", visible: true },
  { key: 7, label: "转让方", visible: true },
  { key: 8, label: "产品名称", visible: true },
  { key: 9, label: "产品类型", visible: true },
  { key: 10, label: "操作人", visible: true },
  { key: 11, label: "导入时间", visible: true },
  { key: 12, label: "导入状态", visible: true },
]);

function getList() {
  loading.value = true;
  const reqForm = proxy.addFieldsRange(queryParams.value, ["importTime"]);
  reqForm.packageNameList = packageNameList.value?.toString();
  if (!reqForm.packageNameList) {
    reqForm.packageNameList = undefined;
  }
  imArchiveList(reqForm)
    .then((res) => {
      dataList.value = res.rows || [];
      total.value = res.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
  };
  packageNameList.value = [];
  getList();
}

function downSourceFile(url) {
  if (!url || url == "") {
    proxy.$modal.msgWarning("源文件不存在，请联系管理员～");
    return false;
  }
  window.open(url);
}

function downFailFile(url) {
  if (!url || url == "") {
    proxy.$modal.msgWarning("失败文件不存在，请联系管理员～");
    return false;
  }
  window.open(url);
}

function formatImportType(importType) {
  return importTypeMap[importType] || "--";
}

function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString();
}

function getstatesArr() {
  getImportState().then((res) => {
    statesArr.value = res.data || [];
  });
}

function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data || [];
  });
}

getPackList();

onBeforeMount(() => {
  queryParams.value.importBatchNum = route.query.batch || undefined;
  getList();
});
</script>

<style scoped></style>
