<template>
  <el-dialog
    v-model="visible"
    title="自定义输入"
    width="800px"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="custom-input-content">
      <!-- 表单表格 -->
      <el-table :data="tableData" border style="width: 100%">
        <el-table-column label="奖罚名称" min-width="180">
          <template #default="{ row }">
            <el-input v-model="row.rewardName" placeholder="请输入奖罚名称" />
          </template>
        </el-table-column>
        <el-table-column label="属性" width="120" align="center">
          <template #default="{ row }">
            <el-select
              v-model="row.positiveNegative"
              placeholder="请选择"
              style="width: 100%"
            >
              <el-option label="+" :value="1" />
              <el-option label="-" :value="2" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="180" align="center">
          <template #default="{ row }">
            <el-input-number
              v-model="row.amount"
              :min="0"
              :precision="4"
              :controls="false"
              placeholder="请输入金额"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button
              type="primary"
              link
              @click="handleAdd"
              v-if="$index === tableData.length - 1"
            >
              增加
            </el-button>
            <el-button type="danger" link @click="handleDelete($index)" v-else>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleConfirm">
        添加
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, getCurrentInstance } from "vue";
import { addAward } from "@/api/serviceFee/settlementData";

const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

const visible = ref(false);
const tableData = ref([]);
const orderId = ref(null);
const loading = ref(false);

// 显示弹窗
function show(id) {
  orderId.value = id;
  visible.value = true;
  // 初始化一行空数据
  tableData.value = [
    {
      rewardName: "",
      positiveNegative: 1,
      amount: undefined,
    },
  ];
}

// 增加一行
function handleAdd() {
  tableData.value.push({
    rewardName: "",
    positiveNegative: 1,
    amount: undefined,
  });
}

// 删除一行
function handleDelete(index) {
  tableData.value.splice(index, 1);
}

// 取消
function handleCancel() {
  visible.value = false;
  tableData.value = [];
}

// 确认添加
function handleConfirm() {
  // 验证数据
  const isValid = tableData.value.every(
    (item) => item.rewardName && item.amount !== undefined && item.amount !== null
  );

  if (!isValid) {
    proxy.$modal.msgWarning("请完善奖罚名称和金额");
    return;
  }

  // 组装数据
  const settlementAwards = tableData.value.map((item) => ({
    orderId: orderId.value,
    rewardName: item.rewardName,
    positiveNegative: item.positiveNegative,
    amount: item.amount,
    sourceType: 2,
  }));

  // 开始加载
  loading.value = true;

  // 调用接口提交
  addAward({ settlementAwards })
    .then(() => {
      proxy.$modal.msgSuccess("添加成功");
      visible.value = false;
      tableData.value = [];
      emit("success");
    })
    .catch(() => {})
    .finally(() => {
      loading.value = false;
    });
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.custom-input-content {
  padding: 10px 0;
}
</style>
