<template>
  <div class="app-container">
    <div class="mb20">
      <el-button type="primary" icon="Plus" @click="handleAdd">添加邮件模板</el-button>
    </div>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="模板ID" align="center" prop="id" width="80" />
      <el-table-column label="邮件模板名称" align="center" prop="templateName" width="150" show-overflow-tooltip />
      <el-table-column label="邮件模板标题" align="center" prop="templateTitle" width="200" show-overflow-tooltip />
      <el-table-column label="邮件模板内容" align="center" prop="templateContent">
        <template #default="{ row }">
          <div class="content-preview-wrap">
            <el-tooltip placement="top" effect="light" raw-content>
              <template #content>
                <div v-html="row.templateContent || ''" class="tooltip-html-content" />
              </template>
              <div class="content-preview">{{ stripHtml(row.templateContent) }}</div>
            </el-tooltip>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="100">
        <template #default="{ row }">
          <el-switch v-model="row.status" :active-value="0" :inactive-value="1" @change="handleStatusChange(row)" />
        </template>
      </el-table-column>
      <el-table-column label="添加人" align="center" prop="createBy" width="120" />
      <el-table-column label="添加时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 添加/编辑邮件模板弹框 -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="1400px" :before-close="cancel"
      :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="模板名称" prop="templateName">
          <el-input ref="templateNameInputRef" v-model="form.templateName" placeholder="请输入模板名称" maxlength="50"
            show-word-limit style="width: 100%" @focus="focusedField = 'templateName'" />
        </el-form-item>

        <el-form-item label="模板标题" prop="templateTitle">
          <el-input ref="templateTitleInputRef" v-model="form.templateTitle" placeholder="请输入模板标题" maxlength="100"
            show-word-limit style="width: 100%" @focus="focusedField = 'templateTitle'" />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="0">启用</el-radio>
            <el-radio :label="1">禁用</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="正文内容" prop="templateContent" style="width: 100%;">
          <div class="template-editor-wrapper">
            <div class="template-item" @focusin="focusedField = 'templateContent'">
              <RichEditor v-model:modelValue="form.templateContent" :key="form" ref="richEditorRef"
                :imgUploadUrl="upload.url" height="400" />
            </div>
            <div class="template-params-wrap">
              <el-tabs v-model="activeName" @tab-change="tabChange">
                <el-tab-pane label="模板变量" :name="1" />
                <el-tab-pane label="表格变量" :name="2" />
              </el-tabs>
              <el-input v-model="searchValue" placeholder="请输入内容" style="margin-bottom: 10px;" />
              <div class="template-params">
                <el-button v-for="(item, index) in filterParamsList" :key="index" class="param-button"
                  @mousedown.prevent="handleParamInsert(item.info)">
                  {{ item.info && item.info.length > 8 ? `${item.info.substring(0, 8)}...]` : item.info }}
                </el-button>
              </div>
            </div>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="MailTemplate">
import { watch, nextTick, onMounted } from 'vue'
import { getToken } from "@/utils/auth";
import {
  getMailTemplateList,
  addMailTemplate,
  updateMailTemplate,
  deleteMailTemplate,
  getTemplateVariables
} from "@/api/mail/mailTemplate";
import RichEditor from "@/components/RichEditor/index.vue";
const { proxy } = getCurrentInstance();

// 上传配置
const upload = reactive({
  headers: { Authorization: "Bearer " + getToken() },
  url: "/file/upload",
});

const loading = ref(false);
const submitLoading = ref(false);
const dialogVisible = ref(false);
const dialogTitle = ref("");
const dataList = ref([]);
const total = ref(0);
const formRef = ref(null);
const myEditorRef = ref(null);
const templateNameInputRef = ref(null);
const templateTitleInputRef = ref(null);
const richEditorRef = ref(null);
const searchValue = ref('');
// 当前聚焦的输入框：templateName | templateTitle | templateContent
const focusedField = ref('templateContent');

// 模板参数列表
const paramsList = ref([]);
const timerId = ref(null); // 延时器
const activeName = ref(1);
// 去除 HTML 标签，用于单元格显示纯文本预览
function stripHtml(html) {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

// 正文内容校验：去掉 HTML 标签后必须有实际文字
const validateTemplateContent = (rule, value, callback) => {
  const text = stripHtml(value);
  if (!text || !text.trim()) {
    callback(new Error("请输入正文内容"));
  } else {
    callback();
  }
};

// 切换tab页
function tabChange() {

}

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const form = ref({
  id: undefined,
  templateName: undefined,
  templateTitle: undefined,
  templateContent: "",
  // 状态：0 启用，1 禁用（与后端保持一致）
  status: 0,
});

const rules = ref({
  templateName: [
    { required: true, message: "请输入模板名称", trigger: "blur" },
  ],
  templateTitle: [
    { required: true, message: "请输入模板标题", trigger: "blur" },
  ],
  templateContent: [
    { validator: validateTemplateContent, trigger: "change" },
  ],
});

// 获取模板参数列表
function getParamsList() {
  getTemplateVariables().then((res) => {
    paramsList.value = res.data;
  });
}
getParamsList();

const filterParamsList = computed(() => {
  return paramsList.value.filter(item => item.type === activeName.value && item.info.includes(searchValue.value));
});

// 点击变量按钮：校验插入点后插入（mousedown 时选区仍在编辑器内）
function handleParamInsert(text) {
  if (focusedField.value === 'templateContent') {
    const inTable = richEditorRef.value?.isSelectionInTable?.() ?? false;
    if (activeName.value === 1 && inTable) {
      proxy.$modal.msgError('请将光标移至表格外再插入模板变量');
      return;
    }
    if (activeName.value === 2 && !inTable) {
      proxy.$modal.msgError('请将光标移至表格内再插入表格变量');
      return;
    }
    if (activeName.value === 2 && richEditorRef.value?.currentCellHasVariable?.()) {
      proxy.$modal.msgError('每个单元格内只能插入一个变量');
      return;
    }
  }
  setContent(text);
}

// 设置模板：根据当前聚焦的输入框插入参数
function setContent(text) {
  const field = focusedField.value;
  if (field === 'templateName') {
    insertIntoInput(templateNameInputRef, 'templateName', text, 50);
  } else if (field === 'templateTitle') {
    insertIntoInput(templateTitleInputRef, 'templateTitle', text, 100);
  } else {
    const isTemplateVar = activeName.value === 1;
    const isTableVar = activeName.value === 2;
    const inserted = richEditorRef.value?.insertText(text, {
      // 模板变量：禁止在表格单元格内插入
      disallowInTable: isTemplateVar,
      // 表格变量：单元格内只能有一个变量（无论类型）
      restrictOnePerCell: isTableVar,
    });
    if (inserted === false) {
      if (isTemplateVar) {
        proxy.$modal.msgError('表格的单元格内不能插入模板变量');
      } else if (isTableVar) {
        proxy.$modal.msgError('每个单元格内只能插入一个变量');
      }
    }
  }
}

// 在输入框光标位置插入文本
function insertIntoInput(inputRef, fieldKey, text, maxLength) {
  const inputEl = inputRef.value?.$el?.querySelector('input');
  if (!inputEl) return;
  const start = inputEl.selectionStart ?? 0;
  const end = inputEl.selectionEnd ?? start;
  const value = form.value[fieldKey] || '';
  const newValue = (value.substring(0, start) + text + value.substring(end)).slice(0, maxLength);
  form.value[fieldKey] = newValue;
  nextTick(() => {
    inputEl.focus();
    const pos = Math.min(start + text.length, newValue.length);
    inputEl.setSelectionRange(pos, pos);
  });
}

// 获取列表
function getList() {
  loading.value = true;
  getMailTemplateList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

// 添加
function handleAdd() {
  resetForm();
  dialogTitle.value = "添加邮件模板";
  dialogVisible.value = true;
}

// 编辑
function handleEdit(row) {
  resetForm();
  dialogTitle.value = "编辑邮件模板";
  form.value = { ...row };
  dialogVisible.value = true;
}

// 删除
function handleDelete(row) {
  proxy.$modal
    .confirm(`是否确认删除邮件模板"${row.templateName}"?删除后无法恢复！`)
    .then(() => {
      deleteMailTemplate(row.id).then(() => {
        proxy.$modal.msgSuccess("删除成功");
        getList();
      });
    })
    .catch(() => { });
}

// 状态切换
function handleStatusChange(row) {
  // 后端约定：0 启用，1 禁用
  const status = row.status === 0 ? "启用" : "禁用";
  proxy.$modal
    .confirm(`确认要${status}"${row.templateName}"模板吗?`)
    .then(() => {
      updateMailTemplate(row).then(() => {
        proxy.$modal.msgSuccess(`${status}成功`);
      });
    })
    .catch(() => {
      // 还原状态
      row.status = row.status === 0 ? 1 : 0;
    });
}

// 提交
function handleSubmit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      const isEdit = !!form.value.id;

      const apiCall = isEdit ? updateMailTemplate(form.value) : addMailTemplate(form.value);
      apiCall
        .then(() => {
          proxy.$modal.msgSuccess(`${isEdit ? "修改" : "添加"}成功`);
          dialogVisible.value = false;
          getList();
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}

// 重置表单
function resetForm() {
  form.value = {
    id: undefined,
    templateName: undefined,
    templateTitle: undefined,
    templateContent: "",
    // 默认启用：0
    status: 0,
  };
  proxy.$refs["formRef"]?.resetFields();
}

// 取消
function cancel() {
  dialogVisible.value = false;
  submitLoading.value = false;
  resetForm();
}

</script>

<style scoped lang="scss">
.content-preview-wrap {
  display: flex;
  justify-content: center;
  width: 100%;
}

.content-preview {
  max-width: 500px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;

  :deep(a) {
    color: #409eff;
  }
}

.tooltip-html-content {
  max-width: 400px;
  max-height: 300px;
  overflow: auto;
  padding: 8px 0;
  line-height: 1.5;
  text-align: left;

  :deep(table) {
    border-collapse: collapse;
    font-size: 12px;
  }

  :deep(td),
  :deep(th) {
    border: 1px solid #ebeef5;
    padding: 6px 10px;
  }

  :deep(p) {
    margin: 0 0 6px;
  }

  :deep(strong) {
    font-weight: 600;
  }

  :deep(a) {
    color: #409eff;
  }
}

.template-editor-wrapper {
  display: flex;
  gap: 15px;
  align-items: flex-start;
  width: 100%;

  .template-item {
    flex: 1;
    min-width: 0;
    width: calc(100% - 215px);
    height: 400px;
  }

  .template-params-wrap {
    flex-shrink: 0;
    width: 200px;
    min-width: 200px;
  }

  .template-params {
    width: 200px;
    max-height: 400px;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-right: 5px;
    padding-top: 0;
    margin-top: 0;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background-color: #dcdfe6;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-track {
      background-color: #f5f7fa;
    }

    .param-button {
      width: 100%;
      min-width: 100%;
      text-align: left;
      justify-content: flex-start;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      padding: 8px 12px;
      background-color: #ecf5ff;
      border-color: #d9ecff;
      color: #409eff;
      margin: 0;

      &:first-child {
        margin-top: 0;
      }

      &:hover {
        background-color: #409eff;
        border-color: #409eff;
        color: #fff;
      }

      &:active {
        background-color: #3a8ee6;
        border-color: #3a8ee6;
        color: #fff;
      }
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
