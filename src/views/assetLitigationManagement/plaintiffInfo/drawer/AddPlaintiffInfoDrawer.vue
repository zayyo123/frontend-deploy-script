<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="1200px"
    append-to-body
    destroy-on-close
    :close-on-click-modal="!saving"
    :close-on-press-escape="!saving"
    :show-close="!saving"
  >
    <div class="drawer-body">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="200px"
      >
        <el-row :gutter="20">
          <el-col :span="12" class="form-col">
            <el-form-item label="公司名称" prop="companyName">
              <el-input v-model="form.companyName" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="公司简称" prop="companyAbbreviation">
              <el-input v-model="form.companyAbbreviation" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="营业执照" prop="companyNo">
              <el-input v-model="form.companyNo" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="营业执照文件" prop="companyNoFile">
              <CustomUpload
                v-model="form.companyNoFile"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('business', v)"
              />
            </el-form-item>
            <el-form-item label="公司性质" prop="companyType">
              <el-select v-model="form.companyType" placeholder="请选择" style="width: 100%">
                <el-option label="无" value="无" />
                <el-option label="股份有限公司" value="股份有限公司" />
                <el-option label="个体工商户" value="个体工商户" />
                <el-option label="有限责任公司" value="有限责任公司" />
              </el-select>
            </el-form-item>
            <el-form-item label="法人代表职位" prop="legalPosition">
              <el-input v-model="form.legalPosition" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表姓名" prop="legalPerson" required>
              <el-input v-model="form.legalPerson" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表手机号" prop="legalPersonPhone" required>
              <el-input v-model="form.legalPersonPhone" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表身份证" prop="legalPersonIdCard" required>
              <el-input v-model="form.legalPersonIdCard" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表身份证正面" prop="legalPersonIdCard1File" required>
              <CustomUpload
                v-model="form.legalPersonIdCard1File"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('idFront', v)"
                @upload-success="() => handleUploadSuccess('legalPersonIdCard1File')"
              />
            </el-form-item>
            <el-form-item label="自然人/法人代表身份证反面" prop="legalPersonIdCard2File" required>
              <CustomUpload
                v-model="form.legalPersonIdCard2File"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('idBack', v)"
                @upload-success="() => handleUploadSuccess('legalPersonIdCard2File')"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12" class="form-col">
            <el-form-item label="法人代表身份证明书" prop="legalPersonIdCardZms">
              <CustomUpload
                v-model="form.legalPersonIdCardZms"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('idProof', v)"
                @upload-success="() => handleUploadSuccess('legalPersonIdCardZms')"
              />
            </el-form-item>
            <el-form-item label="省份" prop="addressProvince" required>
              <el-input v-model="form.addressProvince" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="城市" prop="addressCity" required>
              <el-input v-model="form.addressCity" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="区县" prop="addressArea">
              <el-input v-model="form.addressArea" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="详细地址" prop="regAddress" required>
              <el-input v-model="form.regAddress" placeholder="请输入" clearable />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button :disabled="saving || submitting" @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving || submitting" :disabled="saving || submitting" @click="handleSave">
          {{ submitText }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddPlaintiffInfoDrawer">
import { computed, nextTick, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomUpload from "@/components/CustomUpload/index.vue";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: "add" },
  editData: { type: Object, default: () => ({}) },
  saving: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => {
    if ((props.saving || submitting.value) && v === false) return;
    emit("update:modelValue", v);
  },
});

const formRef = ref(null);
const submitting = ref(false);
const emptyForm = {
  id: undefined,
  companyName: "",
  companyAbbreviation: "",
  companyNo: "",
  companyNoFile: [],
  companyType: "有限责任公司",
  legalPosition: "",
  legalPerson: "",
  legalPersonPhone: "",
  legalPersonIdCard: "",
  legalPersonIdCard1File: [],
  legalPersonIdCard2File: [],
  legalPersonIdCardZms: [],
  addressProvince: "",
  addressCity: "",
  addressArea: "",
  regAddress: "",
};

const drawerTitle = computed(() => (props.mode === "edit" ? "编辑原告信息" : "新增原告信息"));
const submitText = computed(() => (props.mode === "edit" ? "保存修改" : "保存"));

const uploadingState = reactive({
  business: false,
  idFront: false,
  idBack: false,
  idProof: false,
});

const form = reactive({ ...emptyForm });

function setUploading(key, uploading) {
  uploadingState[key] = !!uploading;
}

function resetUploadingState() {
  Object.keys(uploadingState).forEach((key) => {
    uploadingState[key] = false;
  });
}

function normalizeFileList(value, label = "文件") {
  if (!value) return [];
  const normalizeOne = (file) => {
    if (!file) return null;
    if (typeof file === "string") {
      return {
        name: label,
        fileName: label,
        url: file,
        fileUrl: file,
        path: file,
      };
    }
    return {
      ...file,
      name: label,
      fileName: label,
    };
  };
  if (Array.isArray(value)) return value.map(normalizeOne).filter(Boolean);
  return [normalizeOne(value)].filter(Boolean);
}

function extractFirstFileUrl(fileList) {
  if (!Array.isArray(fileList) || fileList.length === 0) return "";
  const firstFile = fileList[0] || {};
  if (typeof firstFile === "string") return firstFile;
  const response = firstFile.response || {};
  return [
    firstFile.fileUrl,
    firstFile.url,
    firstFile.path,
    response.url,
    response.fileUrl,
    response.path,
    response.data?.url,
    response.data?.fileUrl,
    response.data?.path,
  ].find(Boolean) || "";
}

function toApiPayload() {
  return {
    ...form,
    companyNoFile: extractFirstFileUrl(form.companyNoFile),
    legalPersonIdCard1File: extractFirstFileUrl(form.legalPersonIdCard1File),
    legalPersonIdCard2File: extractFirstFileUrl(form.legalPersonIdCard2File),
    legalPersonIdCardZms: extractFirstFileUrl(form.legalPersonIdCardZms),
  };
}

function resetFormData() {
  Object.assign(form, { ...emptyForm });
  form.companyType = "有限责任公司";
  resetUploadingState();
  formRef.value?.clearValidate?.();
}

function fillFormData(data = {}) {
  Object.assign(form, {
    ...emptyForm,
    ...data,
    legalPersonIdCard1File: normalizeFileList(data.legalPersonIdCard1File, "自然人/法人代表身份证正面"),
    legalPersonIdCard2File: normalizeFileList(data.legalPersonIdCard2File, "自然人/法人代表身份证反面"),
    legalPersonIdCardZms: normalizeFileList(data.legalPersonIdCardZms, "法人代表身份证明书"),
    companyNoFile: normalizeFileList(data.companyNoFile, "营业执照文件"),
  });
  resetUploadingState();
  formRef.value?.clearValidate?.();
}

function hasUploading() {
  return Object.values(uploadingState).some(Boolean);
}

function handleUploadSuccess(prop) {
  nextTick(() => {
    formRef.value?.validateField?.(prop);
  });
}

const rules = {
  legalPerson: [{ required: true, message: "请输入自然人/法人代表姓名", trigger: "blur" }],
  legalPersonPhone: [{ required: true, message: "请输入自然人/法人代表手机号", trigger: "blur" }],
  legalPersonIdCard: [{ required: true, message: "请输入自然人/法人代表身份证", trigger: "blur" }],
  legalPersonIdCard1File: [{ required: true, message: "请上传身份证正面文件", trigger: "change" }],
  legalPersonIdCard2File: [{ required: true, message: "请上传身份证反面文件", trigger: "change" }],
  addressProvince: [{ required: true, message: "请输入省份", trigger: "blur" }],
  addressCity: [{ required: true, message: "请输入城市", trigger: "blur" }],
  regAddress: [{ required: true, message: "请输入详细地址", trigger: "blur" }],
};

watch(
  () => visible.value,
  (isOpen) => {
    if (!isOpen) return;
    if (props.mode === "edit") {
      fillFormData(props.editData || {});
      return;
    }
    resetFormData();
  }
);

async function handleSave() {
  if (props.saving || submitting.value) return;
  if (hasUploading()) {
    ElMessage.warning("文件上传中，请上传完成后再保存");
    return;
  }

  try {
    submitting.value = true;
    const valid = await formRef.value?.validate?.();
    if (!valid) {
      ElMessage.error("请填写所有必填项");
      return;
    }

    emit("saved", { mode: props.mode, data: toApiPayload() });
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败，请检查填写内容");
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.drawer-body {
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
}

.form-col :deep(.el-form-item) {
  margin-bottom: 22px; /* 原来 16px，加大给错误提示留空间 */
}

/* 防止错误提示文字被 overflow 裁掉 */
.form-col :deep(.el-form-item__error) {
  padding-top: 2px;
  white-space: nowrap;
}

.form-col :deep(.custom-upload-container .upload-trigger) {
  width: 84px;
  height: 84px;
  border-radius: 6px;
}

.form-col :deep(.custom-upload-container .upload-tip) {
  margin: 8px 0 0;
  line-height: 18px;
  font-size: 12px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
