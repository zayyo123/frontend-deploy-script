<template>
  <el-drawer v-model="drawerVisible" :title="drawerTitle" :size="700" :before-close="handleClose" destroy-on-close>
    <el-form :model="form" :rules="isViewMode ? {} : rules" ref="formRef" label-width="140px" :disabled="isViewMode">
      <!-- 第一部分：选择数据 -->
      <div class="form-section">
        <div class="section-title">选择数据</div>
        
        <el-form-item label="数据来源" prop="dataType">
          <el-radio-group v-model="form.dataType" @change="handleDataTypeChange">
            <el-radio :label="1">按批次生成</el-radio>
            <el-radio :label="2">上传案件</el-radio>
            <el-radio :label="3">上传数据源</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item 
          v-if="form.dataType === 1" 
          label="选择导入批次" 
          prop="batchNo"
        >
          <el-select 
            v-model="form.batchNo" 
            placeholder="请选择导入批次" 
            clearable 
            filterable 
            style="width: 100%"
            @focus="loadBatchOptions"
          >
            <el-option 
              v-for="item in batchOptions" 
              :key="item.info" 
              :label="item.info" 
              :value="item.info" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item 
          v-if="form.dataType === 2 || form.dataType === 3" 
          label="上传文件" 
          prop="fileList"
        >
          <div>
            <!-- 创建模式：显示上传组件 -->
            <template v-if="!isViewMode">
              <FileUpload 
                v-model:fileList="form.fileList"
                :limit="1"
                :fileType="fileType"
                :fileSize="20"
                uploadFileUrl="/file/upload" 
                gateway=""
                :auto-upload="false"
                @success="handleUploadSuccess"
              />
              <div class="upload-tip">
                支持扩展名：{{ fileType.map(ext => '.' + ext).join('、') }}
                <el-button type="primary" link @click="handleDownloadTemplate">下载模板</el-button>
              </div>
            </template>
            <!-- 查看模式：显示已上传文件 -->
            <template v-else>
              <div class="uploaded-file-list">
                <div v-if="uploadedFiles.length > 0" class="file-item" v-for="(file, index) in uploadedFiles" :key="index">
                  <el-link type="primary" :underline="false" @click="handleDownloadFile(file)">
                    {{ file.name }}
                  </el-link>
                </div>
                <div v-else class="no-file-tip">无上传文件</div>
              </div>
            </template>
          </div>
        </el-form-item>
      </div>

      <!-- 第二部分：设置参数 -->
      <div class="form-section">
        <div class="section-title">设置参数</div>
        
        <el-form-item label="任务名称" prop="taskName">
          <el-input 
            v-model="form.taskName" 
            placeholder="请输入任务名称" 
            maxlength="50" 
            show-word-limit 
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="模板类型" prop="templateClassify">
          <template v-if="isViewMode">
            <el-input v-model="form.templateClassifyDisplay" placeholder="-" disabled  style="width: 100%" />
          </template>
          <template v-else>
            <el-cascader 
              v-model="form.templateClassify" 
              :options="templateTypeOptions" 
              placeholder="请选择模板类型" 
              clearable 
              filterable 
              style="width: 100%"
              @focus="loadTemplateTypeOptions"
              @change="handleTemplateClassifyChange"
            />
          </template>
        </el-form-item>
        
        <el-form-item label="模板名称" prop="templateId">
          <template v-if="isViewMode">
            <el-input v-model="form.templateName" disabled placeholder="-" style="width: 100%" />
          </template>
          <template v-else>
            <el-select 
              v-model="form.templateId" 
              placeholder="请选择模板名称" 
              clearable 
              filterable 
              style="width: 100%"
              @focus="loadTemplateOptions"
            >
              <el-option v-for="item in templateOptions" :key="item.code" :label="item.info" :value="item.code" />
            </el-select>
          </template>
        </el-form-item>
        
        <el-form-item label="用印类型" prop="signType">
          <el-radio-group v-model="form.signType" @change="handleSignTypeChange">
            <el-radio :label="0">无需用印</el-radio>
            <el-radio :label="1">公章</el-radio>
            <el-radio :label="2">法人章</el-radio>
            <el-radio :label="3">公章+法人章</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item 
          v-if="form.signType === 1" 
          label="选择公章" 
          prop="officialSignId"
        >
          <template v-if="isViewMode">
            <el-input v-model="form.officialSignName" disabled placeholder="-" style="width: 100%" />
          </template>
          <template v-else>
            <el-select 
              v-model="form.officialSignId" 
              placeholder="请选择公章" 
              clearable 
              filterable 
              style="width: 100%"
              @focus="loadOfficialSealOptions"
            >
              <el-option v-for="item in officialSealOptions" :key="item.code" :label="item.info" :value="item.code" />
            </el-select>
          </template>
        </el-form-item>
        
        <el-form-item 
          v-if="form.signType === 2" 
          label="选择法人章" 
          prop="personSignId"
        >
          <template v-if="isViewMode">
            <el-input v-model="form.personSignName" disabled placeholder="-" style="width: 100%" />
          </template>
          <template v-else>
            <el-select 
              v-model="form.personSignId" 
              placeholder="请选择法人章" 
              clearable 
              filterable 
              style="width: 100%"
              @focus="loadLegalSealOptions"
            >
              <el-option v-for="item in legalSealOptions" :key="item.code" :label="item.info" :value="item.code" />
            </el-select>
          </template>
        </el-form-item>
        
        <el-form-item 
          v-if="form.signType === 3" 
          label="选择公章" 
          prop="officialSignId"
        >
          <template v-if="isViewMode">
            <el-input v-model="form.officialSignName" disabled placeholder="-" style="width: 100%" />
          </template>
          <template v-else>
            <el-select 
              v-model="form.officialSignId" 
              placeholder="请选择公章" 
              clearable 
              filterable 
              style="width: 100%"
              @focus="loadOfficialSealOptions"
            >
              <el-option v-for="item in officialSealOptions" :key="item.code" :label="item.info" :value="item.code" />
            </el-select>
          </template>
        </el-form-item>
        
        <el-form-item 
          v-if="form.signType === 3" 
          label="选择法人章" 
          prop="personSignId"
        >
          <template v-if="isViewMode">
            <el-input v-model="form.personSignName" disabled placeholder="-" style="width: 100%" />
          </template>
          <template v-else>
            <el-select 
              v-model="form.personSignId" 
              placeholder="请选择法人章" 
              clearable 
              filterable 
              style="width: 100%"
              @focus="loadLegalSealOptions"
            >
              <el-option v-for="item in legalSealOptions" :key="item.code" :label="item.info" :value="item.code" />
            </el-select>
          </template>
        </el-form-item>
        
        <el-form-item label="是否增加骑缝章" prop="sewingSeal">
          <el-radio-group v-model="form.sewingSeal">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>
    </el-form>
    
    <template #footer>
      <div v-if="!isViewMode" style="text-align: right; padding: 20px;">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSubmit">确定</el-button>
      </div>
      <div v-else style="text-align: right; padding: 20px;">
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="CreateTaskDrawer">
import FileUpload from "@/components/FileUpload/index.vue";
import { 
  createTask,
  getSignOptions
} from "@/api/docsManagement/batchProduction";
import { getBatchNums } from "@/api/assets/casemanage.js";
import { getClassifyList, getOpenOptions } from "@/api/docsManagement/templates";
import { downloadforjson } from "@/utils/request";

const { proxy } = getCurrentInstance();
const emit = defineEmits(['refresh']);

const drawerVisible = ref(false);
const loading = ref(false);
const isViewMode = ref(false); // 是否为查看模式
const uploadedFiles = ref([]); // 查看模式下的已上传文件列表

// 下拉选项数据
const batchOptions = ref([]);
const templateOptions = ref([]);
const templateTypeOptions = ref([]);
const sealOptions = ref([]);
const officialSealOptions = ref([]);
const legalSealOptions = ref([]);
// 上传文件类型限制
const fileType = ref(['xlsx', 'xls']);

// 表单数据 - 使用后端字段名
const form = ref({
  dataType: 1,           // 数据来源: 1=按批次生成, 2=上传案件, 3=上传数据源
  batchNo: '',           // 导入批次
  fileList: [],          // 临时字段，用于文件上传
  taskName: '',
  templateClassify: [],  // 模板类型改为数组，配合级联选择器
  templateClassifyDisplay: '', // 查看模式下模板类型的显示字段
  templateId: '',
  templateName: '',      // 后端必填字段
  signType: 0,           // 用印类型: 0=无需用印, 1=公章, 2=法人章, 3=公章+法人章
  officialSignId: '',    // 公章ID
  personSignId: '',      // 法人章ID
  officialSignName: '',  // 公章名称（查看模式显示用）
  personSignName: '',    // 法人章名称（查看模式显示用）
  sewingSeal: false,     // 是否增加骑缝章
  fileUrl: ''            // 文件URL
});

// 自动获取模板名称
watch(() => form.value.templateId, (newVal) => {
  // 查看模式下不根据 templateId 派生 templateName，避免覆盖传入值
  if (isViewMode.value) return;
  if (newVal) {
    const template = templateOptions.value.find(item => item.code === newVal);
    form.value.templateName = template?.info || '';
  } else {
    form.value.templateName = '';
  }
});

// 监听文件列表变化，触发校验
watch(() => form.value.fileList, (newList) => {
  if (newList && newList.length > 0) {
    // 文件上传成功后，清除该字段的校验错误
    nextTick(() => {
      proxy.$refs.formRef?.clearValidate('fileList');
    });
  }
}, { deep: true });

// 监听批次号变化，重新加载模板相关选项和印章选项
watch(() => form.value.batchNo, (newBatchNo, oldBatchNo) => {
  // 只有在数据来源为按批次生成且批次号确实发生变化时才重新加载
  if (form.value.dataType === 1 && newBatchNo !== oldBatchNo) {
    // 清空相关表单字段
    form.value.templateClassify = [];
    form.value.templateId = '';
    form.value.templateName = '';
    form.value.officialSignId = '';
    form.value.personSignId = '';
    
    // 如果选择了批次，强制重新加载选项
    if (newBatchNo) {
      loadTemplateTypeOptions(true);
      loadTemplateOptions(true);
      // 重新加载印章选项，清除缓存状态
      sealOptionsLoaded[0] = false;
      sealOptionsLoaded[1] = false;
      // 根据当前用印类型重新加载对应的印章选项
      if (form.value.signType === 1 || form.value.signType === 3) {
        loadSealOptionsByType(0, officialSealOptions, true);
      }
      if (form.value.signType === 2 || form.value.signType === 3) {
        loadSealOptionsByType(1, legalSealOptions, true);
      }
    } else {
      // 如果清空了批次，也清空选项
      templateTypeOptions.value = [];
      templateOptions.value = [];
      officialSealOptions.value = [];
      legalSealOptions.value = [];
      sealOptionsLoaded[0] = false;
      sealOptionsLoaded[1] = false;
    }
  }
});

// 监听模板类型变化，重新加载模板名称选项
watch(() => form.value.templateClassify, (newClassify, oldClassify) => {
  // 查看模式下直接返回，不执行任何操作
  if (isViewMode.value) return;

  // 只有在模板类型确实发生变化时才重新加载
  if (JSON.stringify(newClassify) !== JSON.stringify(oldClassify)) {
    // 清空模板名称相关字段
    form.value.templateId = '';
    form.value.templateName = '';
    
    // 如果选择了模板类型，重新加载模板名称选项
    if (newClassify && newClassify.length > 0) {
      loadTemplateOptions(true);
    } else {
      // 如果清空了模板类型，也清空模板名称选项
      templateOptions.value = [];
    }
  }
}, { deep: true });

// 动态验证规则
const rules = computed(() => {
  const baseRules = {
    dataType: [
      { required: true, message: "请选择数据来源", trigger: "change" }
    ],
    taskName: [
      { required: true, message: "请输入任务名称", trigger: "blur" }
    ],
    templateClassify: [
      { required: true, message: "请选择模板类型", trigger: "change" }
    ],
    templateId: [
      { required: true, message: "请选择模板名称", trigger: "change" }
    ],
    signType: [
      { required: true, message: "请选择用印类型", trigger: "change" }
    ],
    sewingSeal: [
      { required: true, message: "请选择是否增加骑缝章", trigger: "change" }
    ]
  };

  // 按批次生成时，批次号必填
  if (form.value.dataType === 1) {
    baseRules.batchNo = [
      { required: true, message: "请选择导入批次", trigger: "change" }
    ];
  }

  // 上传案件或上传数据源时，文件必填
  if (form.value.dataType === 2 || form.value.dataType === 3) {
    baseRules.fileList = [
      { required: true, message: "请上传文件", trigger: "change" }
    ];
  }

  // 公章时，公章ID必填
  if (form.value.signType === 1) {
    baseRules.officialSignId = [
      { required: true, message: "请选择公章", trigger: "change" }
    ];
  }

  // 法人章时，法人章ID必填
  if (form.value.signType === 2) {
    baseRules.personSignId = [
      { required: true, message: "请选择法人章", trigger: "change" }
    ];
  }

  // 双章时，两个章都必填
  if (form.value.signType === 3) {
    baseRules.officialSignId = [
      { required: true, message: "请选择公章", trigger: "change" }
    ];
    baseRules.personSignId = [
      { required: true, message: "请选择法人章", trigger: "change" }
    ];
  }

  return baseRules;
});

// 计算抽屉标题
const drawerTitle = computed(() => {
  return isViewMode.value ? '查看任务' : '创建生成任务';
});

// 打开抽屉 - 创建模式
function openDrawer() {
  isViewMode.value = false;
  uploadedFiles.value = [];
  drawerVisible.value = true;
}

// 加载模板选项
function loadTemplateOptions(forceReload = false) {
  // 查看模式下直接返回，不执行后续逻辑
  if (isViewMode.value) return;

  if (!forceReload && templateOptions.value.length > 0) return;
  const params = {};
  // 当数据来源为按批次生成且已选择批次时，添加 bindBatch 参数
  if (form.value.dataType === 1 && form.value.batchNo) {
    params.bindBatch = form.value.batchNo;
  }
  // 当数据来源为上传数据源时，添加 assetsDataSource 参数
  if (form.value.dataType === 3) {
    params.assetsDataSource = 1;
  }
  // 添加 classifyLabel 参数，取值模板类型的选中值
  if (form.value.templateClassify && 
      Array.isArray(form.value.templateClassify) && 
      form.value.templateClassify.length > 0) {
    params.classifyLabel = form.value.templateClassify.join('/');
  }
  getOpenOptions(params).then(res => {
    templateOptions.value = res.data || [];
  }).catch(err => {
    console.error('加载模板选项失败:', err);
  });
}

// 加载模板类型选项
function loadTemplateTypeOptions(forceReload = false) {
  // 查看模式下直接返回，不执行后续逻辑
  if (isViewMode.value) return;

  if (!forceReload && templateTypeOptions.value.length > 0) return;
  const params = {};
  // 当数据来源为按批次生成且已选择批次时，添加 bindBatch 参数
  if (form.value.dataType === 1 && form.value.batchNo) {
    params.bindBatch = form.value.batchNo;
  }
  // 当数据来源为上传数据源时，添加 assetsDataSource 参数
  if (form.value.dataType === 3) {
    params.assetsDataSource = 1;
  }
  getClassifyList(params).then(res => {
    templateTypeOptions.value = res.data || [];
  }).catch(err => {
    console.error('加载模板类型选项失败:', err);
  });
}

// 打开抽屉 - 查看模式
function openViewDrawer(row) {
  isViewMode.value = true;
  drawerVisible.value = true;
  
  if (row) {
    
    form.value = {
      ...row,
      fileList: [],
      // 查看模式下，templateClassify 保持为数组格式（用于提交），templateClassifyDisplay 用于显示
      templateClassify: row.templateClassify ? row.templateClassify.split('/') : [],
      templateClassifyDisplay: row.templateClassify || '',
    };
    
    
    // 查看模式下，确保名称字段正确设置（在展开后单独设置，确保不被覆盖）
    form.value.templateName = row.templateName || '';
    form.value.officialSignName = row.officialSignName || '';
    form.value.personSignName = row.personSignName || '';
    
    // 如果有文件URL，设置已上传文件列表用于显示
    if (row.fileUrl) {
      uploadedFiles.value = [{
        name: extractFileName(row.fileUrl) || '已上传文件',
        url: row.fileUrl
      }];
    }
    
    // 确保在异步操作后重新设置名称字段（防止被覆盖）
    nextTick(() => {
      form.value.templateName = row.templateName || '';
      form.value.officialSignName = row.officialSignName || '';
      form.value.personSignName = row.personSignName || '';
    });
  }
}

// 从URL中提取文件名
function extractFileName(url) {
  if (!url) return '';
  const parts = url.split('/');
  return parts[parts.length - 1] || '已上传文件';
}

// 通用：按类型加载印章选项
const sealOptionsLoaded = reactive({ 0: false, 1: false });
function loadSealOptionsByType(signType, targetRef, forceReload = false) {
  try {
    if (!forceReload && sealOptionsLoaded[signType] && Array.isArray(targetRef.value) && targetRef.value.length > 0) {
      return;
    }
    const params = { signType };
    // 添加 relatedBatches 参数，取值当前选中的导入批次
    if (form.value.batchNo) {
      params.relatedBatches = form.value.batchNo;
    }
    getSignOptions(params)
      .then((res) => {
        targetRef.value = res.data || [];
        sealOptionsLoaded[signType] = true;
      })
      .catch((err) => {
        console.error(`加载印章选项失败 signType=${signType}:`, err);
      });
  } catch (e) {
    console.error(`加载印章选项异常 signType=${signType}:`, e);
  }
}

// 数据来源变化处理
function handleDataTypeChange(value) {
  // 清空相关字段
  form.value.batchNo = '';
  form.value.fileList = [];
  form.value.fileUrl = '';
  
  // 清空模板相关字段和选项
  form.value.templateClassify = [];
  form.value.templateId = '';
  form.value.templateName = '';
  templateTypeOptions.value = [];
  templateOptions.value = [];
  
  // 清空印章相关字段和选项
  form.value.officialSignId = '';
  form.value.personSignId = '';
  officialSealOptions.value = [];
  legalSealOptions.value = [];
  sealOptionsLoaded[0] = false;
  sealOptionsLoaded[1] = false;
  
  // 数据来源变化后，重新请求模板类型和模板选项
  nextTick(() => {
    if(!isViewMode.value){
      loadTemplateTypeOptions(true);
      loadTemplateOptions(true);
    }
  });
}

// 模板类型变化处理
function handleTemplateClassifyChange(value) {
  // 清空模板名称相关字段
  form.value.templateId = '';
  form.value.templateName = '';
  
  // 如果选择了模板类型，重新加载模板名称选项
  if (value && value.length > 0) {
    loadTemplateOptions(true);
  } else {
    // 如果清空了模板类型，也清空模板名称选项
    templateOptions.value = [];
  }
}

// 用印类型变化处理
function handleSignTypeChange(value) {
  // 清空相关字段
  form.value.officialSignId = '';
  form.value.personSignId = '';
  
  // 根据新的用印类型加载对应的印章选项
  if (value === 1 || value === 3) {
    // 需要公章
    loadSealOptionsByType(0, officialSealOptions, true);
  }
  if (value === 2 || value === 3) {
    // 需要法人章
    loadSealOptionsByType(1, legalSealOptions, true);
  }
}

// 加载批次号选项
function loadBatchOptions() {
  if (batchOptions.value.length > 0) return;
  getBatchNums().then(res => {
    batchOptions.value = res.data || [];
  }).catch(err => {
    console.error('加载批次选项失败:', err);
  });
}

// 加载签章选项
function loadSealOptions() {
  if (sealOptions.value.length > 0) return;
  // TODO: 调用实际的签章API
  sealOptions.value = [
    { code: 'seal1', info: '签章1' },
    { code: 'seal2', info: '签章2' }
  ];
}

// 加载公章选项
function loadOfficialSealOptions(forceReload = false) {
  loadSealOptionsByType(0, officialSealOptions, forceReload);
}

// 加载法人章选项
function loadLegalSealOptions(forceReload = false) {
  loadSealOptionsByType(1, legalSealOptions, forceReload);
}

// 关闭抽屉
function handleClose() {
  // 只在非查看模式下重置表单验证
  if (!isViewMode.value) {
    proxy.$refs.formRef?.resetFields();
  }
  form.value = {
    dataType: 1,
    batchNo: '',
    fileList: [],
    taskName: '',
    templateClassify: [],
    templateClassifyDisplay: '',
    templateId: '',
    templateName: '',
    signType: 0,
    officialSignId: '',
    personSignId: '',
    officialSignName: '',
    personSignName: '',
    sewingSeal: false,
    fileUrl: ''
  };
  drawerVisible.value = false;
  loading.value = false;
  isViewMode.value = false; // 重置查看模式状态
  uploadedFiles.value = []; // 清空上传文件列表
}

// 下载模板
function handleDownloadTemplate() {
  // 根据数据来源下载不同的模板
  let dataType = null;
  let filename = '';
  
  if (form.value.dataType === 2) {
    // 上传案件
    dataType = 2;
    filename = '案件导入模板.xlsx';
  } else if (form.value.dataType === 3) {
    // 上传数据源
    dataType = 3;
    filename = '数据源导入模板.xlsx';
  } else {
    proxy.$modal.msgWarning('请先选择上传案件或上传数据源');
    return;
  }
  
  downloadforjson('/sign/document/manage/exportTemplate', { dataType }, filename);
}

// 文件上传成功回调
function handleUploadSuccess(response, file, fileList) {
  // 文件上传成功后，清除校验错误
  nextTick(() => {
    proxy.$refs.formRef?.clearValidate('fileList');
  });
}

// 下载已上传的文件
function handleDownloadFile(file) {
  if (!file.url) {
    proxy.$modal.msgWarning('文件地址不存在');
    return;
  }
  

  // proxy.$download.resource(file.url, file.name);
  
  // 临时方案：直接打开链接
  window.open(file.url, '_blank');
}

// 提交表单
function handleSubmit() {
  proxy.$refs.formRef.validate((valid) => {
    if (valid) {
      loading.value = true;
      
      // 解构表单数据
      const { 
        taskName, templateId, templateClassify, templateName,
        dataType, signType, sewingSeal,
        batchNo, officialSignId, personSignId, fileList
      } = form.value;

      const fileUrl = dataType !== 1 && fileList?.length > 0
        ? fileList[0].response?.data?.url || ''
        : '';

      // 获取公章和法人章的info值
      const officialSignName = officialSignId 
        ? officialSealOptions.value.find(item => item.code === officialSignId)?.info || ''
        : '';
      const personSignName = personSignId 
        ? legalSealOptions.value.find(item => item.code === personSignId)?.info || ''
        : '';

      // 构建提交数据
      const submitData = {
        taskName,
        templateId,
        templateClassify: templateClassify.join('/'),
        templateName,
        dataType,
        signType,
        sewingSeal,
        ...(batchNo && { batchNo }),
        ...(fileUrl && { fileUrl }),
        ...(officialSignId && { officialSignId }),
        ...(personSignId && { personSignId }),
        ...(officialSignName && { officialSignName }),
        ...(personSignName && { personSignName })
      };

      createTask(submitData)
        .then(res => {
          proxy.$modal.msgSuccess("创建任务成功");
          handleClose();
          emit('refresh');
        })
        .catch(() => {
          loading.value = false;
        });
    }
  });
}

defineExpose({
  openDrawer,
  openViewDrawer
});
</script>

<style lang="scss" scoped>
.form-section {
  margin-bottom: 30px;
  
  .section-title {
    font-size: 16px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 20px;
    padding-bottom: 10px;

  }
}

:deep(.el-drawer__body) {
  padding: 20px;
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}

:deep(.el-radio-group) {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

:deep(.el-radio) {
  margin-right: 0;
}

.upload-tip {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #999;
  margin-top: 8px;
  line-height: 1.5;
  gap: 4px;
  
  :deep(.el-button--text) {
    font-size: 12px;
    padding: 0;
    height: auto;
    vertical-align: baseline;
  }
}

.uploaded-file-list {
  .file-item {
    margin-bottom: 8px;
    
    :deep(.el-link) {
      font-size: 14px;
    }
  }
  
  .no-file-tip {
    font-size: 14px;
    color: #999;
  }
}
</style>
