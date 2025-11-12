<template>
  <div>
    <el-form class="form-content h-50 mt20" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef" inline
      label-width="120px">
      <el-form-item label="任务批次号" prop="batchNumber">
        <el-input v-model="queryParams.batchNumber" placeholder="请输入任务批次号" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="审批状态" prop="examineState">
        <el-select v-model="queryParams.examineState" placeholder="请选择审批状态" clearable filterable style="width: 320px">
          <el-option label="待处理" value="待处理" />
          <el-option label="已同意" value="已同意" />
          <el-option label="未同意" value="未同意" />
        </el-select>
      </el-form-item>
      <el-form-item label="发起人" prop="createBy">
        <el-input v-model="queryParams.createBy" placeholder="请输入发起人" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="模板类型" prop="templateClassify">
        <el-select v-model="queryParams.templateClassify" placeholder="请选择模板类型" clearable filterable
          @focus="loadTemplateTypeOptions" style="width: 320px">
          <el-option v-for="item in classifyList" :key="item.code" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="模板名称" prop="templateName">
        <el-select v-model="queryParams.templateName" placeholder="请选择模板名称" clearable filterable
          @focus="loadTemplateNameOptions" style="width: 320px">
          <el-option v-for="item in templateOptions" :key="item.code" :label="item.info" :value="item.code" />
        </el-select>
      </el-form-item>
      <el-form-item label="使用签章名称" prop="officialSignName">
        <el-input v-model="queryParams.officialSignName" placeholder="请输入使用签章名称" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="使用签章类型" prop="signType">
        <el-select v-model="queryParams.signType" placeholder="请选择使用签章类型" clearable filterable
          style="width: 320px">
          <el-option v-for="opt in SIGN_TYPE_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <el-row>
      <SelectedAll :dataList="dataList" v-model:selectedArr="selectedArr" v-model:allQuery="allQuery">
      </SelectedAll>

      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="待处理" name="待处理" />
      <el-tab-pane label="已同意" name="已同意" />
      <el-tab-pane label="未同意" name="未同意" />
      <el-tab-pane label="全部" name="全部" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="50" align="center" />
      <el-table-column label="任务批次号" align="center" key="batchNumber" prop="batchNumber" show-overflow-tooltip
        min-width="150" v-if="columns[0].visible" />
      <el-table-column label="文书数" align="center" prop="documentTotal" width="100" key="documentTotal" v-if="columns[1].visible">
        <template #default="scope">
          <!-- 当状态为待生成(1)或生成失败(3)时，显示为普通文本，不可点击 -->
          <span v-if="isDocumentDisabled(scope.row)" class="disabled-text">
            {{ scope.row.documentTotal }}
          </span>
          <!-- 其他状态可点击 -->
          <el-link v-else type="primary" :underline="false" @click="handlePreview(scope.row)">
            {{ scope.row.documentTotal }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" width="120" v-if="columns[2].visible">
        <template #default="{ row, $index }">
          <ApprovalProgress :gridData="gridData" isSequence :key="$index">
            <template #default>
              <el-button type="text" @click="showPopover(row)">
                {{ row.examineState }}
              </el-button>
            </template>
          </ApprovalProgress>
        </template>
      </el-table-column>
      <!-- <el-table-column label="发起人" align="center" key="createBy" prop="createBy" show-overflow-tooltip
        v-if="columns[3].visible" /> -->
      <el-table-column label="模板类型" align="center" key="templateClassify" prop="templateClassify" show-overflow-tooltip
        min-width="120" v-if="columns[4].visible" />
      <el-table-column label="模板名称" align="center" key="templateName" prop="templateName" show-overflow-tooltip
        min-width="150" v-if="columns[5].visible" />
      <el-table-column label="使用签章名称" align="center" key="sealName" show-overflow-tooltip
        min-width="120" v-if="columns[6].visible">
        <template #default="scope">
          {{ [scope.row.officialSignName, scope.row.personSignName].filter(Boolean).join('+') || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="使用签章类型" align="center" key="signType" show-overflow-tooltip
        width="120" v-if="columns[7].visible">
        <template #default="scope">
          {{ SIGN_TYPE_MAP[scope.row.signType] || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="案件来源" align="center" key="dataType" prop="dataType" show-overflow-tooltip
        width="120" v-if="columns[8].visible" />
      <el-table-column label="任务创建人" align="center" key="createBy" prop="createBy" show-overflow-tooltip
        v-if="columns[9].visible" />
      <el-table-column label="任务创建时间" align="center" key="createTime" prop="createTime" width="180"
        v-if="columns[10].visible" />
      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row }">
          <el-button type="text" :disabled="row.authority == 0"
            v-if="row.approveStart !== 0" v-hasPermi="['assets:caseApprove:documentSealPass']"
            @click="handleApprove(1, row)">
            通过
          </el-button>
          <el-button type="text" :disabled="row.authority == 0"
            v-if="row.approveStart !== 0" v-hasPermi="['assets:caseApprove:documentSealNotPass']"
            @click="handleApprove(0, row)">
            不通过
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 审核不通过对话框 -->
    <el-dialog title="审核不通过" v-model="open" width="600px" append-to-body :before-close="cancel"
      :close-on-click-modal="false">
      <el-form :model="form" ref="formRef">
        <el-form-item label="审核原因" prop="reason">
          <el-input v-model="form.reason" type="textarea" show-word-limit maxlength="300" placeholder="请输入" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="notPass">
            确定审核
          </el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- PDF预览抽屉 -->
    <previewDrawer ref="previewDrawerRef" />
  </div>
</template>

<script setup>
import {
  getDocumentSealList,
  documentSealPass,
  documentSealNotPass,
} from "@/api/assets/caseApprove/documentSeal";
import { getProceIndex } from "@/api/assets/caseApprove";
import { 
  getOpenOptions,
  getClassifyList
} from "@/api/docsManagement/templates";
import previewDrawer from "@/views/docsManagement/batchProduction/drawer/previewDrawerEdit";
import { SIGN_TYPE_MAP, SIGN_TYPE_OPTIONS } from "@/utils/enum";

const props = defineProps({
  code: { type: [String, Number] },
});

const { proxy } = getCurrentInstance();
const activeTab = ref("待处理");  // 审批状态标签：待处理/已同意/未同意/全部
const allQuery = ref(false);
const gridData = ref([]);
const showSearch = ref(false);
const selectedArr = ref([]);
const dataList = ref([]);
const loading = ref(false);
const open = ref(false);
const form = ref({});
const subloading = ref(false);
const queryForm = ref({});
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  batchNumber: undefined,        // 任务批次号
  examineState: undefined,       // 审核状态
  createBy: undefined,           // 发起人
  templateClassify: undefined,   // 模板类型
  templateName: undefined,       // 模板名称
  officialSignName: undefined,   // 使用签章名称
  signType: undefined,           // 用印类型
});
const total = ref(0);

// 文书数不可点击的状态：待生成(1)、生成失败(3)
const DISABLED_STATUSES = [1, 3];

// 下拉选项
const classifyList = ref([]);
const templateOptions = ref([]);

// 列显示/隐藏
const columns = ref([
  { "key": 0, "label": "任务批次号", "visible": true },
  { "key": 1, "label": "文书数", "visible": true },
  { "key": 2, "label": "审批状态", "visible": true },
  { "key": 3, "label": "发起人", "visible": true },
  { "key": 4, "label": "模板类型", "visible": true },
  { "key": 5, "label": "模板名称", "visible": true },
  { "key": 6, "label": "使用签章名称", "visible": true },
  { "key": 7, "label": "使用签章类型", "visible": true },
  { "key": 8, "label": "案件来源", "visible": true },
  { "key": 9, "label": "任务创建人", "visible": true },
  { "key": 10, "label": "任务创建时间", "visible": true },
]);

// 获取列表
getList();
function getList() {
  // 由标签控制审批状态筛选；“全部”不带条件
  queryParams.value.examineState = activeTab.value === "全部" ? undefined : activeTab.value;
  const reqForm = JSON.parse(JSON.stringify(queryParams.value));
  queryForm.value = reqForm;
  loading.value = true;
  getDocumentSealList(reqForm).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => loading.value = false);
}

// 标签切换
function tabChange() {
  selectedArr.value = [];
  allQuery.value = false;
  nextTick(() => getList());
}

// 搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  nextTick(() => getList());
}

// 重置
function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    batchNumber: undefined,
    examineState: undefined,
    createBy: undefined,
    templateClassify: undefined,
    templateName: undefined,
    officialSignName: undefined,
    signType: undefined,
  };
  handleQuery();
}

// 选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

// 气泡框展示
function showPopover(row) {
  let req = { applyId: row.id, code: props.code };
  getProceIndex(req).then((res) => {
    gridData.value = res.data;
  });
}

// 表格行能否选择
function checkSelectable() {
  return !allQuery.value;
}

// 判断文书数是否不可点击
function isDocumentDisabled(row) {
  return DISABLED_STATUSES.includes(row?.status);
}

// 预览文书
function handlePreview(row) {
  proxy.$refs.previewDrawerRef.openDrawer(row);
}

// 加载模板类型选项
function loadTemplateTypeOptions() {
  if (classifyList.value.length > 0) return;
  getClassifyList().then(res => {
    classifyList.value = res.data || [];
  });
}

// 加载模板名称选项
function loadTemplateNameOptions() {
  if (templateOptions.value.length > 0) return;
  getOpenOptions().then(res => {
    templateOptions.value = res.data || [];
  });
}

// 审批操作
function handleApprove(type, row) {
  let req = { 
    allQuery: false,
    approveState: activeTab.value  // 添加审批状态标识
  };
  
  if (row) {
    // 操作栏
    req.ids = [row.id];
  } else {
    if (!allQuery.value) {
      req.ids = selectedArr.value.map(item => item.id);
    } else {
      req.queryParam = JSON.parse(JSON.stringify(queryForm.value));
      req.queryParam.pageNum = undefined;
      req.queryParam.pageSize = undefined;
      req.allQuery = true;
    }
  }

  if (type) {
    // 通过审批
    proxy.$modal.confirm('确认通过选中的审批申请吗？').then(() => {
      documentSealPass(req).then(() => {
        proxy.$modal.msgSuccess("操作成功！");
        getList();
      });
    });
  } else {
    // 不通过审批
    reset();
    Object.assign(form.value, req);
    open.value = true;
  }
}

// 重置取消审核表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {};
}

// 取消审核不通过
function cancel() {
  reset();
  loading.value = false;
  open.value = false;
}

// 提交审核不通过
function notPass() {
  form.value.reason = form.value.reason == "" ? undefined : form.value.reason;
  
  // 确保 approveState 字段存在
  if (!form.value.approveState) {
    form.value.approveState = activeTab.value;
  }
  
  subloading.value = true;
  documentSealNotPass(form.value).then(() => {
    proxy.$modal.msgSuccess("操作成功！");
    cancel();
    getList();
  }).finally(() => subloading.value = false);
}

defineExpose({ getList });
</script>

<style lang="scss" scoped>
.handle-div {
  display: flex;

  div {
    flex: 1;
  }

  .right {
    text-align: right;
  }
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

.disabled-text {
  color: #c0c4cc;
  cursor: not-allowed;
}
</style>


