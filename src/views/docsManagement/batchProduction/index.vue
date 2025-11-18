<template>
  <div class="app-container">
    <!-- 筛选条件区 -->
    <el-form class="form-content h-50" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef" :inline="true" label-width="130px">
      <el-form-item label="任务批次号" prop="batchNumber">
        <el-select 
          v-model="queryParams.batchNumber" 
          clearable 
          filterable 
          placeholder="请选择任务批次号" 
          style="width: 240px"
          @focus="loadBatchOptions"
        >
          <el-option v-for="item in batchOptions" :key="item.code" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="任务名称" prop="taskName">
        <el-input 
          v-model="queryParams.taskName" 
          placeholder="请输入任务名称" 
          clearable 
          style="width: 240px"
        />
      </el-form-item>
      
      <el-form-item label="模板名称" prop="templateId">
        <el-select 
          v-model="templateIdsList" 
          clearable 
          filterable 
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择模板名称" 
          style="width: 240px"
          @focus="loadTemplateOptions"
        >
          <el-option v-for="item in templateOptions" :key="item.code" :label="item.info" :value="item.code" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="模板类型" prop="templateClassify">
        <el-cascader 
          v-model="classifyIdsList" 
          :props="{ multiple: true }" 
          :options="classifyList"
          collapse-tags 
          filterable 
          collapse-tags-tooltip 
          placeholder="请选择模板类型" 
          style="width: 240px"
          @focus="loadTemplateTypeOptions"
        />
      </el-form-item>
      
      <el-form-item label="任务创建人" prop="createBy">
        <el-input 
          v-model="queryParams.createBy" 
          placeholder="请输入任务创建人" 
          clearable 
          style="width: 240px"
        />
      </el-form-item>
      
      <el-form-item label="任务创建时间">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 320px"
        />
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <!-- 操作按钮区 -->
    <el-row class="mb10 mt10">
      <el-button type="primary" v-hasPermi="['docsManagement:batchProduction:add']" plain icon="Plus" @click="handleCreateTask">创建生成任务</el-button>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>
    
    <!-- 数据表格 -->
    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="任务批次号" align="center" prop="batchNumber" show-overflow-tooltip min-width="150" key="batchNumber" v-if="columns[0].visible" />
      <el-table-column label="任务名称" align="center" prop="taskName" show-overflow-tooltip min-width="180" key="taskName" v-if="columns[1].visible" />
      <el-table-column label="模板名称" align="center" prop="templateName" show-overflow-tooltip min-width="150" key="templateName" v-if="columns[2].visible" />
      <el-table-column label="模板类型" align="center" prop="templateClassify" show-overflow-tooltip min-width="120" key="templateClassify" v-if="columns[3].visible" />
      <el-table-column label="数据来源" align="center" prop="dataType" width="100" key="dataType" v-if="columns[4].visible">
        <template #default="scope">
          <span>{{ getDataTypeText(scope.row.dataType) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="用印类型" align="center" prop="signType" width="120" key="signType" v-if="columns[5].visible">
        <template #default="scope">
          <span>{{ getSignTypeText(scope.row.signType) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="任务创建人" align="center" prop="createBy" show-overflow-tooltip min-width="120" key="createBy" v-if="columns[6].visible" />
      <el-table-column label="任务创建时间" align="center" prop="createTime" width="180" key="createTime" v-if="columns[7].visible" />
      <el-table-column label="文书数" align="center" prop="documentTotal" width="100" key="documentTotal" v-if="columns[8].visible">
        <template #default="scope">
          <el-link type="primary" :underline="false" @click="handlePreview(scope.row)">
            {{ scope.row.documentTotal }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100" key="status" v-if="columns[9].visible">
        <template #default="scope">
          <el-tag :type="getStatusConfig(scope.row.status).type">
            {{ getStatusConfig(scope.row.status).label }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="180" key="actions" v-if="columns[10].visible">
        <template #default="scope">
          <el-button type="primary" v-hasPermi="['docsManagement:batchProduction:view']" link size="small" @click="handleView(scope.row)">查看</el-button>
          <el-button type="primary" v-hasPermi="['docsManagement:batchProduction:download']" link size="small" @click="handleDownload(scope.row)">下载</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination 
      v-show="total > 0" 
      :total="total" 
      v-model:page="queryParams.pageNum" 
      v-model:limit="queryParams.pageSize"
      @pagination="getList" 
    />
    
    <!-- 创建任务抽屉 -->
    <createTaskDrawer ref="createTaskDrawerRef" @refresh="getList" />
    
    <!-- PDF预览抽屉 -->
    <previewDrawer ref="previewDrawerRef" />
  </div>
</template>

<script setup name="DocsManagement-batchProduction">
import { 
  getTaskList, 
  getBatchOptions
} from "@/api/docsManagement/batchProduction";
import { getClassifyList, getOpenOptions } from "@/api/docsManagement/templates";
import { downloadforjson } from "@/utils/request";
import createTaskDrawer from "./drawer/createTaskDrawer.vue";
import previewDrawer from "./drawer/previewDrawer.vue";

const { proxy } = getCurrentInstance();
const router = useRouter();

// ==================== 常量定义 ====================
// 数据来源映射
const DATA_TYPE_MAP = {
  1: '按批次生成',
  2: '上传案件',
  3: '上传数据源'
};

// 用印类型映射
const SIGN_TYPE_MAP = {
  0: '无需用印',
  1: '公章',
  2: '法人章',
  3: '公章+法人章'
};

// 状态配置映射
const STATUS_CONFIG_MAP = {
  1: { label: '待生成', type: 'info' },
  2: { label: '已生成', type: 'success' },
  3: { label: '生成失败', type: 'danger' },
  4: { label: '用印审批中', type: 'warning' },
  5: { label: '用印审批通过', type: 'success' },
  6: { label: '用印审批不通过', type: 'danger' },
  7: { label: '电子用印中', type: 'warning' },
  8: { label: '电子用印失败', type: 'danger' },
  9: { label: '电子用印完成', type: 'success' },
};

// ==================== 响应式数据 ====================
const loading = ref(false);
const showSearch = ref(false);
const dateRange = ref([]);

// 多选数据
const classifyIdsList = ref([]);
const templateIdsList = ref([]);

// 下拉选项
const batchOptions = ref([]);
const templateOptions = ref([]);
const classifyList = ref([]);  

// 表格列控制
const columns = ref([
  { key: 0, label: `任务批次号`, visible: true },
  { key: 1, label: `任务名称`, visible: true },
  { key: 2, label: `模板名称`, visible: true },
  { key: 3, label: `模板类型`, visible: true },
  { key: 4, label: `数据来源`, visible: true },
  { key: 5, label: `用印类型`, visible: true },
  { key: 6, label: `任务创建人`, visible: true },
  { key: 7, label: `任务创建时间`, visible: true },
  { key: 8, label: `文书数`, visible: true },
  { key: 9, label: `状态`, visible: true },
  { key: 10, label: `操作`, visible: true },
]);

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  batchNumber: undefined,
  taskName: undefined,
  templateId: undefined,
  templateClassify: undefined,
  createBy: undefined,
  startTime: undefined,
  endTime: undefined
});

// 数据列表
const dataList = ref([]);
const total = ref(0);

// 获取列表
function getList() {
  // 处理模板类型多选数据
  let formatterIdsList = classifyIdsList.value.map((item) => {
    let text = item.toString().replace(",", "/");
    return text;
  });
  queryParams.value.templateClassify = formatterIdsList.toString() || undefined;
  
  // 处理模板名称多选数据
  queryParams.value.templateId = templateIdsList.value.length === 0 
    ? undefined 
    : templateIdsList.value.toString();
  
  // 处理时间范围
  if (dateRange.value && dateRange.value.length === 2) {
    queryParams.value.startTime = dateRange.value[0];
    queryParams.value.endTime = dateRange.value[1];
  } else {
    queryParams.value.startTime = undefined;
    queryParams.value.endTime = undefined;
  }
  
  loading.value = true;
  getTaskList(queryParams.value)
    .then(res => {
      dataList.value = res.rows || [];
      total.value = res.total || 0;
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}

// 初始加载
getList();

// 加载批次号选项
function loadBatchOptions() {
  if (batchOptions.value.length > 0) return;
  getBatchOptions().then(res => {
    batchOptions.value = res.data || [];
  });
}

// 加载模板选项
function loadTemplateOptions() {
  if (templateOptions.value.length > 0) return;
  getOpenOptions().then(res => {
    templateOptions.value = res.data || [];
  });
}

// 加载模板类型选项
function loadTemplateTypeOptions() {
  if (classifyList.value.length > 0) return;
  getClassifyList().then(res => {
    classifyList.value = res.data || [];
  });
}

// 查询操作
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

// 重置操作
function resetQuery() {
  proxy.$refs.queryRef?.resetFields();
  dateRange.value = [];
  classifyIdsList.value = [];
  templateIdsList.value = [];
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    batchNumber: undefined,
    taskName: undefined,
    templateId: undefined,
    templateClassify: undefined,
    createBy: undefined,
    startTime: undefined,
    endTime: undefined
  };
  getList();
}

// 创建任务
function handleCreateTask() {
  proxy.$refs.createTaskDrawerRef.openDrawer();
}

// 查看详情
function handleView(row) {
  proxy.$refs.createTaskDrawerRef.openViewDrawer(row);
}

// 预览文书
function handlePreview(row) {
  proxy.$refs.previewDrawerRef.openDrawer(row);
}

/**
 * 获取数据来源文本
 * @param {number} dataType - 数据来源类型值
 * @returns {string} 数据来源文本
 */
function getDataTypeText(dataType) {
  return DATA_TYPE_MAP[dataType] || '-';
}

/**
 * 获取用印类型文本
 * @param {number} signType - 用印类型值
 * @returns {string} 用印类型文本
 */
function getSignTypeText(signType) {
  return SIGN_TYPE_MAP[signType] || '-';
}

/**
 * 获取状态配置
 * @param {number} status - 状态值
 * @returns {object} 状态配置对象 { label, type }
 */
function getStatusConfig(status) {
  return STATUS_CONFIG_MAP[status] || { label: '未知', type: 'info' };
}

// 下载任务
function handleDownload(row) {
  // 参数校验
  if (!row?.id) {
    proxy.$modal.msgWarning('任务数据不完整，无法下载');
    return;
  }

  // // 状态校验：只有已完成的任务才能下载
  // if (row.status !== 2) {
  //   proxy.$modal.msgWarning('只有已完成的任务才能下载');
  //   return;
  // }

  // // 文书数量校验
  // if (!row.documentTotal || row.documentTotal === 0) {
  //   proxy.$modal.msgWarning('该任务暂无文书可下载');
  //   return;

  // 优先使用后端返回的压缩包地址 zipUrl 下载
  if (!row?.zipUrl) {
    proxy.$modal.msgWarning('当前任务暂无可下载的压缩包');
    return;
  }
  proxy.$modal.confirm('是否确认下载该任务的文书？').then(() => {
    // 直接打开 zipUrl 进行下载（文件名由服务端响应头决定）
    window.open(row.zipUrl, '_blank');
  }).catch(() => {
    // 用户取消操作，不做处理
  });
}
</script>

<style lang="scss" scoped>
.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}

.text-center {
  text-align: center;
  margin-bottom: 10px;
}
</style>

