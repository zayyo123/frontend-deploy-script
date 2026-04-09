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
      <div
        class="mb10"
        v-if="rowData?.status === '待发送' || rowData?.status === '机构异议'"
      >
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
            <div v-else-if="row._isFromCustom">
              {{ row.positiveNegative === 1 ? "+" : "-"
              }}{{ proxy.numFilter(row.amount || 0) }}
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
            <el-button
              v-if="
                rowData?.status === '待发送' || rowData?.status === '机构异议'
              "
              type="danger"
              link
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <!-- <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      /> -->
    </div>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button
        v-if="rowData?.status === '待发送' || rowData?.status === '机构异议'"
        type="primary"
        :loading="submitLoading"
        @click="handleSubmit"
      >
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
import {
  getBySourceType,
  correctRepaymentDetails,
} from "@/api/serviceFee/settlementData";
import Pagination from "@/components/Pagination";
import CustomInputDialog from "../dialog/customInputDialog.vue";
import PresetAwardDialog from "../dialog/presetAwardDialog.vue";

const { proxy } = getCurrentInstance();

// 定义事件
const emit = defineEmits(["success"]);

// 自定义输入弹窗引用
const customInputDialogRef = ref(null);
// 预设奖惩弹窗引用
const presetAwardDialogRef = ref(null);

const visible = ref(false);
const loading = ref(false);
const submitLoading = ref(false);
const tableData = ref([]);
const total = ref(0);
const orderId = ref(null);
const rowData = ref({});
const hasSubmitted = ref(false); // 是否已提交
const hasChanges = ref(false); // 是否有变更（添加或删除）
const initialDataIds = ref([]); // 记录初始数据的ID列表
const deletedOriginalIds = ref([]); // 记录删除的初始数据ID

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
});

// 显示抽屉
function show(row) {
  orderId.value = row.id;
  rowData.value = row;
  queryParams.pageNum = 1;
  visible.value = true;
  hasSubmitted.value = false; // 重置提交状态
  hasChanges.value = false; // 重置变更状态
  initialDataIds.value = []; // 重置初始数据ID列表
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
          initialDataIds.value = tableData.value
            .map((item) => item.id)
            .filter((id) => id);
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
      if (row._isFromPreset || row._isFromCustom) {
        // 来自预设奖惩或自定义输入：直接从数组中删除，不需要调用接口
        const index = tableData.value.findIndex(
          (item) => item === row || item.id === row.id,
        );
        if (index !== -1) {
          tableData.value.splice(index, 1);
        }
        hasChanges.value = true;
        proxy.$modal.msgSuccess("删除成功");
      } else {
        // 初始数据：记录到删除列表，从数组删除，不调用接口
        deletedOriginalIds.value.push(row.id);
        const index = tableData.value.findIndex((item) => item.id === row.id);
        if (index !== -1) {
          tableData.value.splice(index, 1);
        }
        hasChanges.value = true;
        proxy.$modal.msgSuccess("删除成功");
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
  console.log("自定义输入成功，返回的数据：", addedData);

  if (addedData && addedData.length > 0) {
    // 给每条数据添加标记，表示来自自定义输入
    const markedData = addedData.map((item) => ({
      ...item,
      _isFromCustom: true, // 标记来源
    }));

    // 直接将数据添加到表格列表，不调用接口
    tableData.value.push(...markedData);
    hasChanges.value = true;
    proxy.$modal.msgSuccess(`已添加 ${addedData.length} 条自定义奖惩`);
  }
}

// 预设奖惩
function handlePresetAward() {
  presetAwardDialogRef.value?.show(rowData.value);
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
    hasChanges.value = true;
    proxy.$modal.msgSuccess(`已添加 ${selectedData.length} 条预设奖惩`);
  }
}

// 取消
function handleCancel() {
  // 只关闭抽屉，清理逻辑在 handleDrawerClosed 中执行
  visible.value = false;
}

// 抽屉关闭完成后的清理
function handleDrawerClosed() {
  console.log("抽屉关闭，是否已提交：", hasSubmitted.value);

  // 重置抽屉内容
  tableData.value = [];
  total.value = 0;
  queryParams.pageNum = 1;
  hasSubmitted.value = false;
  hasChanges.value = false;
  deletedOriginalIds.value = [];
  initialDataIds.value = [];
  rowData.value = {};
}

// 提交并重新生成结算文件
async function handleSubmit() {
  try {
    // 构建addAwardRecords数组：包含所有新添加的数据
    const addAwardRecords = [];

    // 1. 添加自定义输入的数据（标记了_isFromCustom的）
    const customInputData = tableData.value.filter(
      (item) => item._isFromCustom,
    );
    customInputData.forEach((item) => {
      addAwardRecords.push({
        orderId: orderId.value,
        rewardName: item.rewardName,
        source_type: 2, // 2 表示自定义
        positiveNegative: item.positiveNegative,
        amount: item.amount,
      });
    });

    // 2. 添加预设奖惩的数据（标记了_isFromPreset的）
    const presetAwardData = tableData.value.filter(
      (item) => item._isFromPreset,
    );
    presetAwardData.forEach((item) => {
      addAwardRecords.push({
        orderId: orderId.value,
        rewardName: item.rewardName,
        awardId: item.id, // 预设奖惩的id作为awardId
        source_type: 1, // 1 表示预设奖惩
        positiveNegative: item.positiveNegative,
        amount: item.floatingRate, // 预设奖惩的浮动比例作为金额
      });
    });

    // 构建delAwardIds数组：删除的初始数据ID
    const delAwardIds = [...deletedOriginalIds.value];

    // 如果没有添加和删除，提示用户
    if (addAwardRecords.length === 0 && delAwardIds.length === 0) {
      proxy.$modal.msgWarning("没有任何变更需要提交");
      return;
    }
    console.log("提交的数据：", {
      orderId: orderId.value,
      addAwardRecords,
      delAwardIds,
    });

    // 开始加载
    submitLoading.value = true;

    // 调用接口提交
    const res = await correctRepaymentDetails({
      orderId: orderId.value,
      addAwardRecords,
      delAwardIds,
    });

    if (res.code === 200) {
      proxy.$modal.msgSuccess("提交成功，正在重新生成结算文件...");

      // 标记已提交状态
      hasSubmitted.value = true;
      hasChanges.value = false;

      // 清空追踪列表
      deletedOriginalIds.value = [];

      emit("success");
      handleCancel();
    }
  } catch (error) {
    console.error("提交失败:", error);
    if (error?.msg) {
      proxy.$modal.msgError(error.msg);
    } else {
      proxy.$modal.msgError("提交失败，请稍后重试");
    }
  } finally {
    submitLoading.value = false;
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
