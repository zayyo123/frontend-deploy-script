<template>
  <el-drawer
    v-model="visible"
    title="奖惩设置"
    direction="rtl"
    size="60%"
    :close-on-click-modal="false"
    append-to-body
    @closed="handleDrawerClosed"
  >
    <div class="award-drawer-content">
      <!-- 操作按钮 -->
      <div class="mb10">
        <el-button type="primary" @click="handleCustomInput">
          自定义输入
        </el-button>
        <el-button type="primary" @click="handlePresetAward">
          添加预设奖惩
        </el-button>
      </div>

      <!-- 奖惩列表表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        stripe
        style="width: 100%"
      >
        <el-table-column
          prop="rewardName"
          label="奖罚名称"
          min-width="150"
          align="center"
        />
        <el-table-column label="属性" align="center">
          <template #default="{ row }">
            <div v-if="row._isFromPreset">
              {{ row.positiveNegative == 2 ? "-" : "+" }}
              {{
                row.rewardName == "超额奖励"
                  ? row.floatingRate + "%"
                  : row.floatingRate
              }}
            </div>
            <div v-else>
              {{ row.positiveNegative === 1 ? "+" : "-"
              }}{{ proxy.numFilter(row.amount || 0) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="remarks" label="备注" min-width="200" />
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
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
      <el-button type="primary" @click="handleSubmit">
        提交并重新生成结算文件
      </el-button>
    </template>

    <!-- 自定义输入弹窗 -->
    <CustomInputDialog
      ref="customInputDialogRef"
      @success="handleCustomInputSuccess"
    />

    <!-- 预设奖惩弹窗 -->
    <PresetAwardDialog
      ref="presetAwardDialogRef"
      @success="handleAddPresetAward"
    />
  </el-drawer>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { getBySourceType, delAward, deleteAward, correctRepaymentDetails } from "@/api/serviceFee/settlementData";
import Pagination from "@/components/Pagination";
import CustomInputDialog from "../dialog/customInputDialog.vue";
import PresetAwardDialog from "../dialog/presetAwardDialog.vue";

const { proxy } = getCurrentInstance();

// 自定义输入弹窗引用
const customInputDialogRef = ref(null);
// 预设奖惩弹窗引用
const presetAwardDialogRef = ref(null);

const visible = ref(false);
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const orderId = ref(null);
const hasSubmitted = ref(false); // 是否已提交
const initialDataIds = ref([]); // 记录初始数据的ID列表
const customInputDataIds = ref([]); // 记录自定义输入添加的数据ID
const deletedOriginalIds = ref([]); // 记录删除的原始数据ID

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
});

// 显示抽屉
function show(id) {
  orderId.value = id;
  queryParams.pageNum = 1;
  visible.value = true;
  hasSubmitted.value = false; // 重置提交状态
  initialDataIds.value = []; // 重置初始数据ID列表
  customInputDataIds.value = []; // 重置自定义输入数据ID列表
  deletedOriginalIds.value = []; // 重置删除的原始数据ID列表
  getList();
}

// 获取列表
function getList() {
  loading.value = true;
  getBySourceType({
    ...queryParams,
    orderId: orderId.value,
  })
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.rows || [];
        total.value = res.total || 0;

        // 只在首次加载时记录初始数据的ID（如果 initialDataIds 还没有值）
        if (initialDataIds.value.length === 0) {
          initialDataIds.value = tableData.value.map(item => item.id).filter(id => id);
        }
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

// 删除
function handleDelete(row) {
  proxy.$modal
    .confirm(`确认删除奖惩项"${row.rewardName}"吗？`, "删除确认")
    .then(() => {
      // 检查数据来源
      if (row._isFromPreset) {
        // 来自预设奖惩：直接从数组中删除，不需要调用接口
        const index = tableData.value.findIndex(
          (item) => item === row || item.id === row.id,
        );
        if (index !== -1) {
          tableData.value.splice(index, 1);
        }
        proxy.$modal.msgSuccess("删除成功");
      } else {
        // 检查是否是初始数据（在initialDataIds中的）
        const isInitialData = initialDataIds.value.includes(row.id);

        if (isInitialData) {
          // 初始数据：记录到删除列表，从数组删除，不调用接口
          deletedOriginalIds.value.push(row.id);
          const index = tableData.value.findIndex((item) => item.id === row.id);
          if (index !== -1) {
            tableData.value.splice(index, 1);
          }
          proxy.$modal.msgSuccess("删除成功");
        } else {
          // 自定义输入添加的数据：需要调用接口删除
          return delAward({ id: row.id }).then(() => {
            // 从customInputDataIds中移除该ID
            const index = customInputDataIds.value.indexOf(row.id);
            if (index !== -1) {
              customInputDataIds.value.splice(index, 1);
            }
          });
        }
      }
    })
    .then(() => {
      // 只有调用接口的情况下才需要刷新列表
      if (!row._isFromPreset) {
        const isInitialData = initialDataIds.value.includes(row.id);
        if (!isInitialData) {
          getList();
        }
      }
    })
    .catch(() => {});
}

// 自定义输入
function handleCustomInput() {
  customInputDialogRef.value?.show(orderId.value);
}

// 处理自定义输入成功
function handleCustomInputSuccess(addedData) {
  console.log('自定义输入成功，返回的数据：', addedData);

  // 保存当前的预设奖惩数据
  const presetAwards = tableData.value.filter(item => item._isFromPreset);
  // 保存刷新前的ID列表
  const beforeRefreshIds = tableData.value.filter(item => !item._isFromPreset && item.id).map(item => item.id);

  // 刷新列表
  getList().then(() => {
    // 刷新完成后，把预设奖惩数据重新添加回去
    if (presetAwards.length > 0) {
      tableData.value.push(...presetAwards);
    }

    // 找出新增的数据ID（在刷新列表后新出现的ID）
    const afterRefreshIds = tableData.value.filter(item => !item._isFromPreset && item.id).map(item => item.id);
    const newIds = afterRefreshIds.filter(id => !beforeRefreshIds.includes(id));

    if (newIds.length > 0) {
      console.log('检测到新增的自定义输入数据ID：', newIds);
      customInputDataIds.value.push(...newIds);
      console.log('当前customInputDataIds：', customInputDataIds.value);
    }
  });
}

// 预设奖惩
function handlePresetAward() {
  presetAwardDialogRef.value?.show(orderId.value);
}

// 添加预设奖惩到列表
function handleAddPresetAward(selectedData) {
  // selectedData 是从 presetAwardDialog 传递过来的选中的数据数组
  if (selectedData && selectedData.length > 0) {
    // 给每条数据添加标记，表示来自预设奖惩
    const markedData = selectedData.map((item) => ({
      ...item,
      _isFromPreset: true, // 标记来源
    }));

    // 将选中的数据添加到表格列表
    tableData.value.push(...markedData);

    // 可选：显示成功提示
    proxy.$modal.msgSuccess(`已添加 ${selectedData.length} 条预设奖惩`);
  }
}

// 取消
function handleCancel() {
  // 只关闭抽屉，清理逻辑在 handleDrawerClosed 中执行
  visible.value = false;
}

// 抽屉关闭完成后的清理
async function handleDrawerClosed() {
  console.log('抽屉关闭，是否已提交：', hasSubmitted.value);
  console.log('当前customInputDataIds：', customInputDataIds.value);

  try { // 无论如何都尝试调用接口清理，防止数据残留
    await deleteAward({ id: orderId.value });
  } catch (error) {
    console.log('deleteAward清理失败：', error);
  }

  // 如果未提交，删除自定义输入添加的数据
  if (!hasSubmitted.value && customInputDataIds.value.length > 0) {
    try {
      console.log('准备删除自定义输入数据，IDs：', customInputDataIds.value);
      await Promise.all(customInputDataIds.value.map((id) => delAward({ id })));
      console.log('删除自定义输入数据成功');
    } catch (error) {
      console.error('删除自定义输入数据失败：', error);
    }
  }

  // 重置抽屉内容
  tableData.value = [];
  total.value = 0;
  queryParams.pageNum = 1;
  hasSubmitted.value = false;
  customInputDataIds.value = [];
  deletedOriginalIds.value = [];
}

// 提交并重新生成结算文件
async function handleSubmit() {
  try {
    // 构建addRepaymentRecords数组：包含所有新添加的数据
    const addRepaymentRecords = [];

    // 1. 添加自定义输入的数据（在customInputDataIds中的）
    const customInputData = tableData.value.filter(item =>
      customInputDataIds.value.includes(item.id) && !item._isFromPreset
    );
    addRepaymentRecords.push(...customInputData);

    // 2. 添加预设奖惩的数据（标记了_isFromPreset的）
    const presetAwardData = tableData.value.filter(item => item._isFromPreset);
    addRepaymentRecords.push(...presetAwardData);

    // 构建deleteRepaymentRecordIds数组：删除的初始数据ID
    const deleteRepaymentRecordIds = [...deletedOriginalIds.value];

    // 如果没有添加和删除，提示用户
    if (addRepaymentRecords.length === 0 && deleteRepaymentRecordIds.length === 0) {
      proxy.$modal.msgWarning("没有任何变更需要提交");
      return;
    }
    console.log("提交的数据：", {
      orderId: orderId.value,
      addRepaymentRecords,
      deleteRepaymentRecordIds,
    });
    
    // 调用接口提交
    const res = await correctRepaymentDetails({
      orderId: orderId.value,
      addRepaymentRecords,
      deleteRepaymentRecordIds,
    });

    if (res.code === 200) {
      proxy.$modal.msgSuccess("提交成功，正在重新生成结算文件...");

      // 标记已提交状态
      hasSubmitted.value = true;

      // 清空追踪列表
      customInputDataIds.value = [];
      deletedOriginalIds.value = [];

      // 刷新列表
      await getList();
    }
  } catch (error) {
    console.error("提交失败:", error);
    if (error?.msg) {
      proxy.$modal.msgError(error.msg);
    } else {
      proxy.$modal.msgError("提交失败，请稍后重试");
    }
  }
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.award-drawer-content {
  padding: 0 20px;
}
</style>
