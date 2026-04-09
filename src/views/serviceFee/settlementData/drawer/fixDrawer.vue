<template>
  <el-drawer
    v-model="visible"
    title="去修正"
    direction="rtl"
    size="80%"
    :close-on-click-modal="false"
    append-to-body
    @close="handleClose"
  >
    <div class="fix-drawer-content">
      <!-- 提示语 -->
      <el-alert
        :title="`以下明细数据为：${rowInfo.teamName || '--'}、${rowInfo.settlementMonth || '--'} 的结算数据。针对明细数据进行新增或剔除后，可重新生成结算文件。`"
        type="info"
        :closable="false"
        show-icon
        class="mb20"
      />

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

      <!-- 操作按钮 -->
      <div class="mb10">
        <el-button type="primary" @click="handleAddData">添加数据</el-button>
      </div>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        stripe
        border
        style="width: 100%"
        max-height="500"
      >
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
          align="center"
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
        <el-table-column prop="rate" label="执行费率(%)" width="100" align="center">
          <template #default="{ row }">
            {{ row.isNewAdded ? '-' : (row.rate ?? '-') }}
          </template>
        </el-table-column>
        <el-table-column prop="fee" label="结算服务费" width="150" align="center">
          <template #default="{ row }">
            {{ row.isNewAdded ? '-' : (row.fee ?? '-') }}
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
        <el-table-column
          label="操作"
          width="100"
          align="center"
          fixed="right"
        >
          <template #default="{ row }">
            <el-button
              type="danger"
              link
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 添加数据弹窗 -->
    <AddDataDialog ref="addDataDialogRef" @success="handleAddDataSuccess" />

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleConfirm">
        确认修改并重新生成结算文件
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import {
  getRepaymentDetailsList
} from "@/api/serviceFee/settlementData";
import { correctRepaymentDetails } from "@/api/serviceFee/settlementData";
import AddDataDialog from "../dialog/addDataDialog.vue";

const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

// 添加数据弹窗引用
const addDataDialogRef = ref(null);

const visible = ref(false);
const loading = ref(false);
const submitLoading = ref(false);
const tableData = ref([]);
const initialTableData = ref([]); // 保存初始数据，用于对比修改
const deleteRepaymentRecordIds = ref([]); // 记录删除的数据id

const rowInfo = reactive({
  teamName: "",
  settlementMonth: "",
  orderId: null,
});

const queryParams = reactive({
  caseId: undefined,
  lockTime: undefined,
  debtorName: undefined,
  orderId: null,
});

// 显示抽屉
function show(row) {
  rowInfo.teamName = row.teamName;
  rowInfo.settlementMonth = row.settlementMonth;
  rowInfo.orderId = row.id;

  queryParams.orderId = row.id;
  queryParams.pageNum = 1;
  visible.value = true;
  getList();
}

// 获取列表数据
function getList() {
  loading.value = true;
  getRepaymentDetailsList(queryParams)
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.data || [];
        // 保存初始数据（深拷贝）- 使用相同的数据源
        initialTableData.value = JSON.parse(JSON.stringify(res.data || []));
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

// 查询
function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

// 重置查询参数
function handleReset() {
  queryParams.caseId = undefined;
  queryParams.lockTime = undefined;
  queryParams.debtorName = undefined;
  queryParams.pageNum = 1;
  getList();
}

// 重置所有状态
function resetDrawerState() {
  tableData.value = [];
  initialTableData.value = [];
  deleteRepaymentRecordIds.value = [];
  queryParams.caseId = undefined;
  queryParams.lockTime = undefined;
  queryParams.debtorName = undefined;
  queryParams.orderId = null;
  queryParams.pageNum = 1;
  queryParams.pageSize = 10;
  rowInfo.teamName = "";
  rowInfo.settlementMonth = "";
  rowInfo.orderId = null;
  submitLoading.value = false;
}

// 抽屉关闭事件
function handleClose() {
  resetDrawerState();
}

// 取消
function handleCancel() {
  visible.value = false;
}

// 添加数据
function handleAddData() {
  addDataDialogRef.value?.show();
}

// 添加数据成功回调
function handleAddDataSuccess(selectedData) {
  // 将选中的数据添加到当前表格
  selectedData.forEach((item) => {
    // 检查是否已存在（通过billId判断）
    const exists = tableData.value.some((row) => row.billId === item.billId);
    if (!exists) {
      tableData.value.push({
        ...item,
        id: item.billId, // 将billId映射为id
        isNewAdded: true, // 标记为新添加的数据
      });
    }
  });

  proxy.$modal.msgSuccess(`成功添加 ${selectedData.length} 条数据`);
}

// 删除数据
function handleDelete(row) {
  // 如果数据有id，说明是初始数据，需要记录删除的id
  if (row.id) {
    deleteRepaymentRecordIds.value.push(row.id);
  }

  // 从列表中删除
  const index = tableData.value.findIndex((item) => item.billId === row.billId);
  if (index > -1) {
    tableData.value.splice(index, 1);
  }
}

// 确认修改
function handleConfirm() {
  if (tableData.value.length === 0 && deleteRepaymentRecordIds.value.length === 0) {
    proxy.$modal.msgWarning("暂无数据可修改");
    return;
  }

  // 验证服务费数据（跳过新添加的数据）
  const invalidData = tableData.value.filter(
    (item) => !item.isNewAdded && (item.fee === undefined || item.fee === null || item.fee < 0)
  );

  if (invalidData.length > 0) {
    proxy.$modal.msgWarning("请完善所有行的结算服务费，且不能为负数");
    return;
  }

  submitLoading.value = true;

  // 找出新增的数据（在当前列表中但不在初始列表中）
  const addRepaymentRecords = tableData.value.filter((item) => {
    return !initialTableData.value.some((initial) => initial.billId === item.billId);
  });

  // 找出修改的数据（在初始列表中存在，但数据有变化）
  const updateRepaymentRecords = tableData.value.filter((item) => {
    const initial = initialTableData.value.find((init) => init.billId === item.billId);
    if (!initial) return false;

    // 对比关键字段是否有变化
    return (
      item.remainingPrincipal !== initial.remainingPrincipal ||
      item.fee !== initial.fee
    );
  });

  // 组装请求数据
  const params = {
    orderId: rowInfo.orderId,
    addRepaymentRecords: addRepaymentRecords,
    updateRepaymentRecords: updateRepaymentRecords,
    deleteRepaymentRecordIds: deleteRepaymentRecordIds.value,
  };
  correctRepaymentDetails(params)
    .then(() => {
      proxy.$modal.msgSuccess("修改成功，已重新生成结算文件");
      visible.value = false;
      emit("success");
    })
    .catch(() => {})
    .finally(() => {
      submitLoading.value = false;
    });
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.fix-drawer-content {
  padding: 0 20px;
}

.mb10 {
  margin-bottom: 10px;
}

.mb20 {
  margin-bottom: 20px;
}
</style>
