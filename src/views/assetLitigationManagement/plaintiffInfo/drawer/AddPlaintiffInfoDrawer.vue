<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="1200px"
    append-to-body
    destroy-on-close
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
            <el-form-item label="公司简称" prop="companyShortName">
              <el-input v-model="form.companyShortName" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="营业执照" prop="businessLicenseNo">
              <el-input v-model="form.businessLicenseNo" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="营业执照文件" prop="businessLicenseFiles">
              <CustomUpload
                v-model="form.businessLicenseFiles"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('business', v)"
              />
            </el-form-item>
            <el-form-item label="公司性质" prop="companyNature">
              <el-select v-model="form.companyNature" placeholder="请选择" clearable style="width: 100%">
                <el-option label="有限责任公司" value="有限责任公司" />
                <el-option label="股份有限公司" value="股份有限公司" />
                <el-option label="个体工商户" value="个体工商户" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
            <el-form-item label="法人代表职位" prop="legalPosition">
              <el-input v-model="form.legalPosition" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表姓名" prop="legalName" required>
              <el-input v-model="form.legalName" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表手机号" prop="legalPhone" required>
              <el-input v-model="form.legalPhone" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表身份证" prop="legalIdNo" required>
              <el-input v-model="form.legalIdNo" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="自然人/法人代表身份证正面" prop="legalIdFrontFiles" required>
              <CustomUpload
                v-model="form.legalIdFrontFiles"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('idFront', v)"
              />
            </el-form-item>
            <el-form-item label="自然人/法人代表身份证反面" prop="legalIdBackFiles" required>
              <CustomUpload
                v-model="form.legalIdBackFiles"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('idBack', v)"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12" class="form-col">
            <el-form-item label="法人代表身份证明书" prop="legalIdProofFiles">
              <CustomUpload
                v-model="form.legalIdProofFiles"
                :multiple="false"
                :limit="1"
                accept=".pdf"
                :fileSize="3"
                tip="每次仅限上传一份pdf文件（.pdf格式），最大不超过3M"
                @uploading-change="(v) => setUploading('idProof', v)"
              />
            </el-form-item>
            <el-form-item label="省份" prop="province" required>
              <el-input v-model="form.province" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="城市" prop="city" required>
              <el-input v-model="form.city" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="区县" prop="district">
              <el-input v-model="form.district" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="详细地址" prop="detailAddress" required>
              <el-input v-model="form.detailAddress" placeholder="请输入" clearable />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">
          {{ submitText }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddPlaintiffInfoDrawer">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomUpload from "@/components/CustomUpload/index.vue";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: "add" },
  editData: { type: Object, default: () => ({}) },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const formRef = ref(null);
const saving = ref(false);
const emptyForm = {
  companyName: "",
  companyShortName: "",
  businessLicenseNo: "",
  businessLicenseFiles: [],
  companyNature: "",
  legalPosition: "",
  legalName: "",
  legalPhone: "",
  legalIdNo: "",
  legalIdFrontFiles: [],
  legalIdBackFiles: [],
  legalIdProofFiles: [],
  province: "",
  city: "",
  district: "",
  detailAddress: "",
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

function normalizeFileList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  return [value];
}

function resetFormData() {
  Object.assign(form, { ...emptyForm });
  resetUploadingState();
  formRef.value?.clearValidate?.();
}

function fillFormData(data = {}) {
  Object.assign(form, {
    ...emptyForm,
    ...data,
    legalPhone: data.legalPhone || data.phone || "",
    legalIdNo: data.legalIdNo || data.idNumber || "",
    legalPosition: data.legalPosition || data.position || "",
    businessLicenseFiles: normalizeFileList(data.businessLicenseFiles),
    legalIdFrontFiles: normalizeFileList(data.legalIdFrontFiles),
    legalIdBackFiles: normalizeFileList(data.legalIdBackFiles),
    legalIdProofFiles: normalizeFileList(data.legalIdProofFiles),
  });
  resetUploadingState();
  formRef.value?.clearValidate?.();
}

function hasUploading() {
  return Object.values(uploadingState).some(Boolean);
}

const rules = {
  legalName: [{ required: true, message: "请输入自然人/法人代表姓名", trigger: "blur" }],
  legalPhone: [{ required: true, message: "请输入自然人/法人代表手机号", trigger: "blur" }],
  legalIdNo: [{ required: true, message: "请输入自然人/法人代表身份证", trigger: "blur" }],
  legalIdFrontFiles: [{ required: true, message: "请上传身份证正面文件", trigger: "change" }],
  legalIdBackFiles: [{ required: true, message: "请上传身份证反面文件", trigger: "change" }],
  province: [{ required: true, message: "请输入省份", trigger: "blur" }],
  city: [{ required: true, message: "请输入城市", trigger: "blur" }],
  detailAddress: [{ required: true, message: "请输入详细地址", trigger: "blur" }],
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

function handleSave() {
  if (hasUploading()) {
    ElMessage.warning("文件上传中，请上传完成后再保存");
    return;
  }
  formRef.value?.validate?.((valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      console.log({ mode: props.mode, data: { ...form } })
      emit("saved", { mode: props.mode, data: { ...form } });
      ElMessage.success("保存成功（演示）");
      visible.value = false;
    } finally {
      saving.value = false;
    }
  });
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