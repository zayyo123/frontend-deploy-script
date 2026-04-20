<template>
  <el-dialog
    v-model="visible"
    title="添加预设奖惩"
    width="900px"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="preset-award-content">
      <!-- 预设奖惩表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        height="400"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column
          label="奖罚名称"
          prop="rewardName"
          align="center"
          min-width="120"
        />
        <el-table-column label="属性" align="center" width="100">
          <template #default="{ row }">
            <div>
              {{ row.positiveNegative == 2 ? "-" : "+" }}
              {{
                row.rewardName == "超额奖励"
                  ? row.floatingRate + "%"
                  : row.floatingRate
              }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="备注" prop="remarks" align="center" min-width="200">
          <template #default="{ row }">
            <el-tooltip
              v-if="row.remarks && row.remarks.length > 20"
              :content="row.remarks"
              placement="top"
            >
              <span>{{ row.remarks.substring(0, 20) + "..." }}</span>
            </el-tooltip>
            <span v-else>{{ row.remarks || "-" }}</span>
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
      <el-button type="primary" @click="handleConfirm">
        添加
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { getAwardSetting } from "@/api/finance/rateSetting";
import Pagination from "@/components/Pagination";

const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

const visible = ref(false);
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const selectedRows = ref([]);

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  state: 1, // 默认查询启用的预设奖惩
});

// 显示弹窗
function show(row) {
  queryParams.pageNum = 1;
  Object.assign(queryParams, {
    teamId: row.teamId,
  }); // 更新当前行数据
  visible.value = true;
  selectedRows.value = [];
  getList();
}

// 获取预设奖惩列表
function getList() {
  loading.value = true;
  console.log("查询参数:", JSON.parse(JSON.stringify(queryParams)));
  getAwardSetting(queryParams)
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.rows || [];
        total.value = res.total || 0;
      }
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

// 表格选择变化
function handleSelectionChange(selection) {
  selectedRows.value = selection;
}

// 取消
function handleCancel() {
  visible.value = false;
  selectedRows.value = [];
}

// 确认添加
function handleConfirm() {
  if (selectedRows.value.length === 0) {
    proxy.$modal.msgWarning("请选择要添加的预设奖惩");
    return;
  }

  // 将选中的数据传递给父组件
  emit("success", selectedRows.value);

  // 关闭弹窗并清空选择
  visible.value = false;
  selectedRows.value = [];
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.preset-award-content {
  padding: 10px 0;
}
</style>
