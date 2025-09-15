<template>
  <el-dialog 
    title="修改记录" 
    v-model="open" 
    width="800px" 
    append-to-body 
    :before-close="cancel"
  >
    <el-table 
      v-loading="loading" 
      :data="recordList" 
      border 
      style="width: 100%"
      max-height="500px"
    >
      <el-table-column 
        label="修改时间" 
        prop="createTime" 
        align="center" 
        width="180px"
        show-overflow-tooltip
        :formatter="(row) => formatDate(row.createTime)"
      />
      <el-table-column 
        label="修改人" 
        prop="createBy" 
        align="center" 
        width="120px"
        show-overflow-tooltip
      />
      <el-table-column 
        label="修改前流程" 
        prop="approverBefore" 
        align="center" 
        show-overflow-tooltip
      />
      <el-table-column 
        label="修改后流程" 
        prop="approverAfter" 
        align="center" 
        show-overflow-tooltip
      />
    </el-table>
    
    <!-- 分页 -->
    <pagination 
      v-show="total > 0" 
      :total="total" 
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" 
      @pagination="getList" 
    />
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="ModifyRecord">
import { selectWithApproveHistory } from "@/api/system/verify";
import { formatDate } from "@/utils/index";

const { proxy } = getCurrentInstance();

// 响应式数据
const open = ref(false);
const loading = ref(false);
const total = ref(0);
const recordList = ref([]);
const currentRow = ref({});

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  approveCode: undefined, // 审批类型代码
});

// 打开弹窗
function openDialog(row) {
  currentRow.value = row;
  queryParams.approveCode = row.approveCode;
  queryParams.pageNum = 1;
  open.value = true;
  getList();
}

// 获取修改记录列表
function getList() {
  loading.value = true;
  selectWithApproveHistory(queryParams).then((res) => {
    recordList.value = res.rows;
    total.value = res.total;
  }).catch((error) => {
    console.error('获取审批步骤修改历史记录失败:', error);
    const errorMsg = error?.msg || error?.message || '获取修改记录失败';
    proxy.$modal.msgError(errorMsg);
  }).finally(() => {
    loading.value = false;
  });
}

// 关闭弹窗
function cancel() {
  open.value = false;
  recordList.value = [];
  total.value = 0;
  currentRow.value = {};
  queryParams.approveCode = undefined;
}

// 暴露方法给父组件调用
defineExpose({
  openDialog,
});
</script>

<style lang="scss" scoped>
.dialog-footer {
  text-align: center;
}

:deep(.el-dialog__body) {
  padding-bottom: 10px;
}
</style>
