<template>
  <div class="app-container">
    <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
      <el-form-item label="资产包" prop="packageName">
        <el-select
          v-model="packageNameList"
          style="width: 240px"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          max-collapse-tags="1"
          @change="changePackageName"
          placeholder="请选择资产包"
        >
          <el-option
            v-for="item in classifyList"
            :key="item.batchNum"
            :label="item.packageName"
            :value="item.batchNum"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center mb20">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">
        查询
      </el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <el-table
      v-loading="loading"
      :data="dataList"
      row-key="rowKey"
      border
      :span-method="tableSpanMethod"
      ref="multipleTableRef"
      max-height="60vh"
    >
      <el-table-column
        label="资产包名称"
        prop="packageName"
        align="center"
        min-width="220"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="回款分配结构-分配类别（回款额占比）"
        prop="allocationDisplay"
        align="center"
        min-width="300"
        v-if="columns[1].visible"
      >
        <template #default="{ row }">
          {{ row.allocationDisplay }}
        </template>
      </el-table-column>
      <el-table-column
        label="最近更新时间"
        prop="updateTime"
        align="center"
        min-width="160"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="最近更新人"
        prop="updateBy"
        align="center"
        min-width="160"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="操作栏"
        prop=""
        align="center"
        width="180px"
        fixed="right"
      >
        <template #default="{ row }">
          <el-button type="text" @click="toEdit(row)">编辑分配结构</el-button>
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
    <EditAllocateDrawer ref="editAllocateDrawerRef" @success="getList" />
  </div>
</template>

<script setup name="PackageStructure">
import { computed, ref } from "vue";
import { gitManageList } from "@/api/investorMgmt/investorMgmtIndex";
import { formatParamsArray } from "@/utils/ruoyi";
import EditAllocateDrawer from "./dialog/editAllocate.vue";
import { packageStructureList } from "@/api/investorMgmt/packageStructure.js";

const { proxy } = getCurrentInstance();
const loading = ref(false);
const editAllocateDrawerRef = ref();

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  packageName: [],
});

const classifyList = ref([]);
const packageNameList = ref([]);
const sourceList = ref([]);
const total = ref(0);
const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  {
    key: 1,
    label: "回款分配结构-分配类别（回款额占比）",
    visible: true,
  },
  { key: 2, label: "最近更新时间", visible: true },
  { key: 3, label: "最近更新人", visible: true },
]);

function hasValue(value) {
  return ![null, undefined, ""].includes(value);
}

// 按金额分配展示金额，按比例分配展示比例，保持在同一列内追加括号说明。
function getAllocationSuffix(allocation) {
  const allocationProperty = allocation.allocationProperty || "";

  if (allocationProperty.startsWith("amount_") && hasValue(allocation.allocationAmount)) {
    return `${Number(allocation.allocationAmount)}元`;
  }

  if (hasValue(allocation.allocationRatio)) {
    return `${Number(allocation.allocationRatio)}%`;
  }

  return "";
}

const dataList = computed(() => {
  return sourceList.value.flatMap((item, itemIndex) => {
    const details = item.details?.length
      ? item.details
      : [{ funderName: "-", categoryName: "-" }];

    return details.map((allocation, index) => {
      const funderName = allocation.funderName ?? "-";
      const categoryName = allocation.categoryName ?? "-";
      const allocationSuffix = getAllocationSuffix(allocation);

      return {
        ...item,
        allocationCategory: categoryName,
        allocationDisplay: allocationSuffix
          ? `${funderName}-${categoryName}（${allocationSuffix}）`
          : `${funderName}-${categoryName}`,
        allocationIndex: index,
        allocationLength: details.length,
        rowKey: `${item.id ?? item.assetManageId ?? item.packageName ?? itemIndex}-${index}`,
      };
    });
  });
});

function tableSpanMethod({ row, columnIndex }) {
  const mergeColumnIndexes = [0, 2, 3,4];

  if (!mergeColumnIndexes.includes(columnIndex)) {
    return [1, 1];
  }

  if (row.allocationIndex === 0) {
    return [row.allocationLength, 1];
  }

  return [0, 0];
}

function getList() {
  loading.value = true;
  const reqForm = formatParamsArray(queryParams.value, []);

  packageStructureList(reqForm)
    .then((res) => {
      sourceList.value = res.rows || [];
      total.value = res.total || 0;
    })
    .finally(() => (loading.value = false));
}
getList();

function getInvestorConfigList() {
  gitManageList().then((res) => {
    classifyList.value = res.rows;
  });
}
getInvestorConfigList();

function changePackageName() {
  queryParams.value.packageName = packageNameList.value
    .map((batchNum) =>
      classifyList.value.find((item) => item.batchNum === batchNum)?.packageName,
    )
    .filter(Boolean);
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.$refs.queryRef.resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    packageName: [],
  };
  packageNameList.value = [];
  getList();
}

function toEdit(row) {
  editAllocateDrawerRef.value?.openDrawer(row.batchNum);
}
</script>
<style lang="scss" scoped>
.red-text {
  color: red;
  margin-right: 13px;
}

.button-row {
  display: flex;
  justify-content: flex-end;
}
</style>
