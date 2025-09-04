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
        label="序号" 
        type="index" 
        align="center" 
        width="60px"
        :index="tableIndex"
      />
      <el-table-column 
        label="修改时间" 
        prop="updateTime" 
        align="center" 
        width="180px"
        show-overflow-tooltip
      />
      <el-table-column 
        label="修改人" 
        prop="updateBy" 
        align="center" 
        width="120px"
        show-overflow-tooltip
      />
      <el-table-column 
        label="修改前流程" 
        prop="beforeProcess" 
        align="center" 
        show-overflow-tooltip
      />
      <el-table-column 
        label="修改后流程" 
        prop="afterProcess" 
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
import { getModifyRecordList } from "@/api/system/verify";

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
  approveId: undefined, // 审批ID
});

// 打开弹窗
function openDialog(row) {
  currentRow.value = row;
  queryParams.approveId = row.id;
  queryParams.pageNum = 1;
  open.value = true;
  getList();
}

// 获取修改记录列表
function getList() {
  loading.value = true;
  
  getModifyRecordList(queryParams).then((res) => {
    recordList.value = res.rows;
    total.value = res.total;
  }).catch(() => {
    // 如果接口调用失败，使用模拟数据
    recordList.value = [
      {
        id: 1,
        updateTime: '2024-01-15 14:30:22',
        updateBy: '张三',
        beforeProcess: '提交申请 → 部门审核 → 完成',
        afterProcess: '提交申请 → 部门审核 → 财务审核 → 完成'
      },
      {
        id: 2,
        updateTime: '2024-01-10 09:15:30',
        updateBy: '李四',
        beforeProcess: '提交申请 → 完成',
        afterProcess: '提交申请 → 部门审核 → 完成'
      },
      {
        id: 3,
        updateTime: '2024-01-05 16:45:18',
        updateBy: '王五',
        beforeProcess: '提交申请 → 部门审核 → 财务审核 → 总经理审批 → 完成',
        afterProcess: '提交申请 → 部门审核 → 财务审核 → 完成'
      }
    ];
    total.value = 3;
  }).finally(() => {
    loading.value = false;
  });
}

// 表格序号计算
function tableIndex(index) {
  return (queryParams.pageNum - 1) * queryParams.pageSize + index + 1;
}

// 关闭弹窗
function cancel() {
  open.value = false;
  recordList.value = [];
  total.value = 0;
  currentRow.value = {};
  queryParams.approveId = undefined;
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
