<template>
  <el-dialog
    title="添加"
    v-model="open"
    width="800px"
    :before-close="cancel"
    append-to-body
  >
    <div class="mb10" style="text-align: right">
      <el-button
        type="primary"
        @click="addRisk"
        :disabled="!selectedArr || selectedArr?.length == 0"
        :loading="addloading"
      >
        添加
      </el-button>
    </div>
    <el-table
      ref="multipleTableRef"
      :data="tableData"
      style="width: 100%"
      v-loading="loading"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="id" prop="id" width="120" />
      <el-table-column prop="rewardName" label="奖罚名称" width="120" />
      <el-table-column label="属性" key="positiveNegative" align="center">
        <template #default="scope">
          <span v-if="scope.row.positiveNegative && scope.row.floatingRate">{{
            `${scope.row.positiveNegative == 1 ? "+" : "-"}${
              scope.row.floatingRate
            }`
          }}</span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="remarks"
        width="320"
        label="备注"
        class-name="remarks"
      >
        <template #default="scope">
          <el-tooltip placement="top">
            <template #content>
              <p style="max-width: 300px">{{ scope.row.remarks }}</p>
            </template>
            <div>
              <span>{{
                scope.row.remarks?.length > 50
                  ? `${scope.row.remarks?.substring(0, 50)}...`
                  : scope.row.remarks
              }}</span>
            </div>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getTable"
    />
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="cancel"> 确定 </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { getAwardData, addTeamRisk } from "@/api/finance/settlementCenter";
import { nextTick } from "vue";
const { proxy } = getCurrentInstance();
const emits = defineEmits(["getRiskList","getTotalList"]);
//弹窗属性
const open = ref(false);
const loading = ref(false);
const addloading = ref(false);
const total = ref(0);
//表格数据
const tableData = ref([]);
const selectedArr = ref([]);
const awardIdList = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const ids = ref([]);
const selectId = ref(undefined);
const subDetailsId = ref(undefined);
//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  ids.value = selection.map((item) => item.id);
}

//开启弹窗
function opendialog(awaids, id, detailsId) {
  open.value = true;
  awardIdList.value = awaids ?? [];
  selectId.value = id;
  subDetailsId.value = detailsId;
  nextTick(() => {
    getTable();
  });
}

//获取数据
function getTable() {
  let req = {
    ids: awardIdList.value.length == 0 ? "" : awardIdList.value.toString(),
  };
  loading.value = true;
  getAwardData(req)
    .then((res) => {
      tableData.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .catch((err) => {
      loading.value = false;
    });
}

//添加规则
function addRisk() {
  let newAwaIdList = [...awardIdList.value, ...ids.value];
  const req = JSON.parse(JSON.stringify(selectedArr.value));
  req.forEach((item, index) => {
    item.detailsId = subDetailsId.value;
    item.awardId = item.id;
  });
  addloading.value = true;
  addTeamRisk(req)
    .then((res) => {
      addloading.value = false;
      proxy.$modal.msgSuccess("添加成功！");
      awardIdList.value = newAwaIdList;
      getTable();
    })
    .catch((err) => {
      addloading.value = false;
    });
}

//取消
function cancel() {
  tableData.value = selectedArr.value = awardIdList.value = [];
  emits("getRiskList");
  emits("getTotalList");
  open.value = false;
}

defineExpose({
  opendialog,
});
</script>

<style lang="scss" scoped>
</style>
