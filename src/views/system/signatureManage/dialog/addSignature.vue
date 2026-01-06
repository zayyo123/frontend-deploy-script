<template>
  <el-dialog
    :title="['添加签章', '修改签章'][apiType]"
    v-model="open"
    width="750px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="queryParams" :rules="rules" ref="queryRef" label-width="110px">
      <el-form-item label="签章名称" prop="signName">
        <el-input
          v-model="queryParams.signName"
          placeholder="请输入签章名称"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="签章类型" prop="signType">
        <el-radio-group v-model="queryParams.signType">
          <el-radio :label="0">公司章</el-radio>
          <el-radio :label="1">个人章</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="导入批次" prop="relatedBatches">
        <el-select
          v-model="importBatchList"
          placeholder="请选择导入批次"
          clearable
          filterable
          :reserve-keyword="false"
          collapse-tags-tooltip
          multiple
          collapse-tags
          style="width: 320px"
          @change="changeImportBatch"
        >
          <el-option
            v-for="item in importBatchOptions"
            :key="item.info"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="签章ID" prop="signCode">
        <el-input
          v-model="queryParams.signCode"
          placeholder="请输入签章ID"
          maxlength="20"
          show-word-limit
        /><br />
        <span>签章ID来自深圳CA提供，如无请联系产品;</span>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="queryParams.status">
          <el-radio :label="0">启动</el-radio>
          <el-radio :label="1">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="选择机构" prop="teamIds">
        <el-select
          v-model="teamIdsList"
          placeholder="请选择机构名称"
          clearable
          :reserve-keyword="false"
          collapse-tags-tooltip
          multiple
          collapse-tags
          style="width: 320px"
          @change="changeTeam"
        >
          <el-option-group
            v-for="group in teamOptions"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="item in group.children"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          type="textarea"
          maxlength="300"
          show-word-limit
          rows="3"
          placeholder="请输入备注"
        />
      </el-form-item>
      <el-form-item label="上传签章" prop="signPic">
        <el-input v-if="false" v-model="queryParams.signPic" />
        <el-upload
          drag
          :limit="1"
          accept=".png,.jpg,jpeg"
          :headers="upload.headers"
          :action="upload.url"
          :before-upload="handleFileUploadBefore"
          :on-change="handleEditChange"
          :on-remove="handleContractRemove"
          :on-success="handleFileSuccess"
          :file-list="fileList"
          :disabled="isedit"
          :auto-upload="true"
        >
          <el-icon class="avatar-uploader-icon" color="#999999" :size="40"
            ><Plus
          /></el-icon>
          <template #tip>
            <div class="el-upload__tip">
              <span class="mr10"
                >选择上传，上传内容为.png .jpg .jpeg 、内容不能超过20M</span
              >
            </div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button type="primary" @click="changeSuccess" :loading="loading">确定</el-button>
      <el-button @click="cancel">取消</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { getAppealTeam } from "@/api/team/team";
import { addSignList, editSignList } from "@/api/system/signatureManage";
import { getBatchNums } from "@/api/assets/casemanage";
import { getToken } from "@/utils/auth";
const { proxy } = getCurrentInstance();

const emit = defineEmits(["getList"]);

const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});

const apiType = ref(undefined);

const apiInfo = ref([addSignList, editSignList]);

const open = ref(false);

const loading = ref(false);

const data = reactive({
  queryParams: {
    signName: undefined,
    signType: 0,
    signCode: undefined,
    status: 0,
    teamIds: undefined,
    relatedBatches: undefined,
    signPic: undefined,
  },

  rules: {
    signName: [{ required: true, message: "请输入签章名称", trigger: "blur" }],
    signType: [{ required: true, message: "请选择签章类型", trigger: "change" }],
  },
});

const teamOptions = ref([]);

const teamIdsList = ref([]);

const importBatchOptions = ref([]);

const importBatchList = ref([]);

const fileList = ref([]);

const { queryParams, rules } = toRefs(data);

getAppealTeam().then((res) => {
  teamOptions.value = res.data;
});

// 获取导入批次列表
getBatchNums().then((res) => {
  importBatchOptions.value = Array.isArray(res?.data) ? res.data : [];
});

const openDialog = (value, row) => {
  apiType.value = value;
  if (apiType.value == 1) {
    queryParams.value = JSON.parse(JSON.stringify(row));
    // 处理signCode空值，如果为空字符串则设为undefined
    if (queryParams.value.signCode === '' || queryParams.value.signCode === null) {
      queryParams.value.signCode = undefined;
    }
    if (queryParams.value.teamIds) {
      teamIdsList.value = queryParams.value.teamIds.split(",");
      teamIdsList.value = teamIdsList.value.map((item) => `temd:${item}`);
    } else {
      teamIdsList.value = [];
    }
    if (queryParams.value.relatedBatches) {
      importBatchList.value = queryParams.value.relatedBatches.split(",");
    } else {
      importBatchList.value = [];
    }
    // 回显签章图片
    if (queryParams.value.signPic) {
      // 从 URL 中提取文件名，格式：[ID]_[真实文件名].[扩展名]
      const fullFileName = queryParams.value.signPic.split('/').pop() || '';
      // 去掉扩展名
      const nameWithoutExt = fullFileName.substring(0, fullFileName.lastIndexOf('.')) || fullFileName;
      // 提取第一个下划线后的部分作为真实文件名
      const fileName = nameWithoutExt.includes('_') 
        ? nameWithoutExt.substring(nameWithoutExt.indexOf('_') + 1) 
        : nameWithoutExt;
      
      fileList.value = [{
        name: fileName || '签章图片',
        url: queryParams.value.signPic
      }];
    } else {
      fileList.value = [];
    }
    // 回显签章图片
    if (queryParams.value.signPic) {
      // 从 URL 中提取文件名，格式：[ID]_[真实文件名].[扩展名]
      const fullFileName = queryParams.value.signPic.split('/').pop() || '';
      // 去掉扩展名
      const nameWithoutExt = fullFileName.substring(0, fullFileName.lastIndexOf('.')) || fullFileName;
      // 提取第一个下划线后的部分作为真实文件名
      const fileName = nameWithoutExt.includes('_') 
        ? nameWithoutExt.substring(nameWithoutExt.indexOf('_') + 1) 
        : nameWithoutExt;
      
      fileList.value = [{
        name: fileName || '签章图片',
        url: queryParams.value.signPic
      }];
    } else {
      fileList.value = [];
    }
  } else {
    // 新增模式：重置数据并设置默认值
    reset();
    changeSelectAll();
    changeTeam();
  }
  open.value = true;
};

// 处理新增的时候下拉框默认多选全选
const changeSelectAll = () => {
  const fliterOption = teamOptions.value
    .filter((item) => item.children?.length !== 0)
    .map((item) => item.children);
  if (fliterOption?.length > 0) {
    fliterOption.forEach((item) => {
      teamIdsList.value.push(...item);
    });
  }
  teamIdsList.value = teamIdsList.value.map((item) => item.id);
};

const cancel = () => {
  reset();
  open.value = false;
};

const reset = () => {
  proxy.resetForm("queryRef");
  queryParams.value = {
    signName: undefined,
    signType: 0,
    signCode: undefined,
    status: 0,
    teamIds: undefined,
    relatedBatches: undefined,
    signPic: undefined,
  };
  teamIdsList.value = [];
  importBatchList.value = [];
  fileList.value = []; // 清空上传的文件列表
  // emit("getList");
};

const changeSuccess = () => {
  proxy.$refs["queryRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      // 过滤掉空值参数，特别是signCode为空字符串时不传递
      const params = { ...queryParams.value };
      // 处理signCode：如果为空、null、undefined或只包含空格，则不传递该字段
      if (!params.signCode || 
          params.signCode === null || 
          params.signCode === undefined || 
          (typeof params.signCode === 'string' && params.signCode.trim() === '')) {
        delete params.signCode;
      }
      apiInfo.value[apiType.value](params)
        .then((res) => {
          proxy.$modal.msgSuccess("操作成功");
          cancel();
          emit("getList");
        })
        .finally(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
};

const changeTeam = () => {
  let teamString = teamIdsList.value?.toString();
  queryParams.value.teamIds = teamString.replace(/temd:/g, "");
};

const changeImportBatch = () => {
  queryParams.value.relatedBatches = importBatchList.value?.toString();
};

//上传案件文件
function submitFile() {
  proxy.$refs["uploadRef"].submit();
}

/** 文件上传前的处理*/
const handleFileUploadBefore = (file, fileList) => {
  let size = file.size;
  if (size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过100M!");
    return false;
  }
};

function handleFileEditChange(file, fileList) {
  if (fileList?.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件");
    fileList.pop();
    return false;
  }
}

//文件列表变化
function handleEditChange(file, fileList) {
  if (file.size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过100M!");
    fileList.pop();
    return false;
  }
  if (fileList?.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件");
    fileList.pop();
    return false;
  }
}

//案件上传文件列表变化
function handleCaseEditChange(file, fileList) {
  if (file.name.indexOf(".xlsx") == -1 && file.name.indexOf(".vsb") == -1) {
    proxy.$modal.msgWarning("请上传.xlsx或.vsb格式文件！");
    fileList.pop();
    return false;
  }
  if (fileList.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件！");
    fileList.pop();
    return false;
  }
}

/* 案件上传文件移除 */
function handleRemove(file, fileList) {
  form.value.fileUrl = "";
}

const handleFileSuccess = (response, file, fileList) => {
  const { code, data } = response;
  if (code !== 200) {
    proxy.$modal.msgWarning(`文件《${file.name}》上传失败！`);
    file.status = "error";
    return false;
  } else {
    proxy.$modal.msgSuccess("文件上传成功！");
    queryParams.value.signPic = data.url;
  }
};

//上传文件移除
function handleContractRemove(file, fileList) {
  // 清空签章图片字段
  queryParams.value.signPic = undefined;
  
  if (file.response && file.response.code === 200) {
    let id = file.response.data;
    // let index = form.value.contractIds.indexOf(id);
    // form.value.contractIds.splice(index, 1);
  }
}

defineExpose({ openDialog });
</script>

<style lang="scss" scoped>
:deep(.el-upload) {
  .el-upload-dragger {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 200px;
    height: 150px;
  }
}
</style>
