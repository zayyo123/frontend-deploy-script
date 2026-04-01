<template>
  <el-dialog
    v-model="visible"
    title="添加数据"
    width="90%"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="add-data-content">
      <!-- 筛选表单 -->
      <el-form :model="queryParams" :inline="true" class="mb10">
        <el-form-item label="案件ID：">
          <el-input
            v-model="queryParams.caseId"
            placeholder="请输入案件ID"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="锁定时间：">
          <el-date-picker
            v-model="queryParams.lockTime"
            type="date"
            placeholder="请选择锁定时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="债务人姓名：">
          <el-input
            v-model="queryParams.debtorName"
            placeholder="请输入债务人姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        stripe
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column
          prop="billId"
          label="账单ID"
          width="100"
          align="center"
        />
        <el-table-column
          prop="remainingPrincipal"
          label="结算的剩余本金"
          width="150"
          align="right"
        >
          <template #default="{ row }">
            <el-input-number
              v-model="row.remainingPrincipal"
              :min="0"
              :precision="2"
              :controls="false"
              placeholder="请输入"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        <el-table-column prop="rate" label="执行费率" width="100" align="center" />
        <el-table-column label="结算服务费" width="150" align="center">
          <template #default="{ row }">
            <el-input-number
              v-model="row.fee"
              :min="0"
              :precision="2"
              :controls="false"
              placeholder="请输入"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        <el-table-column prop="caseId" label="案件ID" width="120" align="center" />
        <el-table-column
          prop="packageName"
          label="资产包名称"
          min-width="150"
          align="center"
        />
        <el-table-column prop="product" label="产品" width="100" align="center" />
        <el-table-column
          prop="entrustingCaseBatchNum"
          label="批次号"
          min-width="150"
          align="center"
        />
      </el-table>

      <!-- 分页 -->
      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </div>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm">添加</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { getbelongList } from "@/api/finance/belong";
import Pagination from "@/components/Pagination";

const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

const visible = ref(false);
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const selectedRows = ref([]);

const queryParams = reactive({
  caseId: undefined,
  lockTime: undefined,
  debtorName: undefined,
  pageNum: 1,
  pageSize: 10,
  belong: "1"
});

// 显示弹窗
function show() {
  queryParams.pageNum = 1;
  visible.value = true;
  selectedRows.value = [];
  getList();
}

// 获取列表数据
function getList() {
  loading.value = true;
  console.log("查询参数：", queryParams);
  getbelongList(queryParams)
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.rows || [];
        total.value = res.total || 0;
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

// 表格选择变化
function handleSelectionChange(selection) {
  selectedRows.value = selection;
}

// 查询
function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

// 重置
function handleReset() {
  queryParams.caseId = undefined;
  queryParams.lockTime = undefined;
  queryParams.debtorName = undefined;
  queryParams.pageNum = 1;
  getList();
}

// 取消
function handleCancel() {
  visible.value = false;
  selectedRows.value = [];
}

// 确认添加
function handleConfirm() {
  if (selectedRows.value.length === 0) {
    proxy.$modal.msgWarning("请选择要添加的数据");
    return;
  }

  // 验证服务费数据
  const invalidData = selectedRows.value.filter(
    (item) => item.fee === undefined || item.fee === null || item.fee < 0
  );

  if (invalidData.length > 0) {
    proxy.$modal.msgWarning("所选数据的结算服务费必须填写且不能为负数");
    return;
  }

  // 触发成功事件，传递选中的数据
  emit("success", selectedRows.value);
  visible.value = false;
  selectedRows.value = [];
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.add-data-content {
  padding: 10px 0;
}

.mb10 {
  margin-bottom: 10px;
}
</style>
