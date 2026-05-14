<template>
  <el-drawer
    v-model="drawerVisible"
    :title="drawerTitle"
    size="720px"
    destroy-on-close
    @closed="handleClosed"
  >
    <div class="drawer-body">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="资产包">
          <span class="readonly-text">{{ displayPackageName }}</span>
        </el-form-item>
        <el-form-item label="月份">
          <span class="readonly-text">{{ displayStatMonth }}</span>
        </el-form-item>
        <el-form-item label="回款总额">
          <span class="readonly-text">{{ displayRepayment }}</span>
        </el-form-item>
        <el-form-item label="AMC结算时间" prop="amcSettlementTime">
          <el-date-picker
            v-model="form.amcSettlementTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结算凭证" prop="voucherUrls" required>
          <div class="upload-content">
            <el-upload
              ref="uploadRef"
              drag
              multiple
              show-file-list
              :limit="10"
              v-model:file-list="fileList"
              accept=".png,.jpg,.jpeg,.pdf"
              :headers="upload.headers"
              :action="upload.url"
              :before-upload="beforeUpload"
              :on-success="handleFileSuccess"
              :on-error="handleFileError"
              :on-exceed="handleExceed"
              :on-remove="handleRemove"
            >
              <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
              <div class="el-upload__text">
                点击或将文件拖到此处上传
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  支持扩展名：.png、.jpg、.pdf，每次最多上传10个文件
                </div>
              </template>
            </el-upload>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit"
          >确认</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="SettlementDrawer">
import { UploadFilled } from "@element-plus/icons-vue";
import {
  assetPackageRepaymentSettlementComplete,
  assetPackageRepaymentSettlementInfo,
  assetPackageRepaymentUpdateSettlementMessage,
} from "@/api/finance/offsetEntry";
import { numFilter } from "@/utils/common";
import { getToken } from "@/utils/auth";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["success"]);

const MODE_SETTLEMENT_COMPLETE = "settlementComplete";
const MODE_EDIT_SETTLEMENT_MESSAGE = "editSettlementMessage";

const drawerVisible = ref(false);
const drawerMode = ref(MODE_SETTLEMENT_COMPLETE);
const submitting = ref(false);
const fileList = ref([]);
const uploadRef = ref(null);
const formRef = ref(null);
const currentRow = ref(null);

const upload = reactive({
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});

const form = reactive({
  amcSettlementTime: undefined,
  voucherUrls: "",
});

const drawerTitle = computed(() =>
  drawerMode.value === MODE_EDIT_SETTLEMENT_MESSAGE
    ? "修改结算消息"
    : "结算完成"
);

function urlsFromFileList() {
  return fileList.value
    .filter(
      (f) =>
        f.status === "success" &&
        f.response &&
        f.response.code === 200 &&
        f.response.data &&
        f.response.data.url
    )
    .map((f) => f.response.data.url);
}

function syncVoucherField() {
  const urls = urlsFromFileList();
  form.voucherUrls = urls.length ? urls.join(",") : "";
}

const rules = reactive({
  amcSettlementTime: [
    { required: true, message: "请选择AMC结算时间", trigger: "change" },
  ],
  voucherUrls: [
    {
      validator(_rule, _value, callback) {
        if (!urlsFromFileList().length) {
          callback(new Error("请上传结算凭证"));
        } else {
          callback();
        }
      },
      trigger: "change",
    },
  ],
});

const displayPackageName = computed(() => {
  const name = currentRow.value?.packageName;
  return name != null && String(name).trim() !== "" ? name : "-";
});

const displayStatMonth = computed(() => {
  const m = currentRow.value?.statMonth;
  return m != null && String(m).trim() !== "" ? m : "-";
});

const displayRepayment = computed(() =>
  numFilter(currentRow.value?.repaymentAmount)
);

const ALLOW_EXT = /\.(png|jpg|jpeg|pdf)$/i;

function pickExistingSettlementDate(row) {
  if (!row || typeof row !== "object") return undefined;
  const v =
    row.amcSettlementTime ??
    row.amcSettlementDate ??
    row.amcSettleDate ??
    row.settlementDate;
  if (v == null || String(v).trim() === "") return undefined;
  const s = String(v).trim();
  return s.length >= 10 ? s.slice(0, 10) : s;
}

function parseExistingVoucherUrls(row) {
  if (!row || typeof row !== "object") return [];
  const arr =
    row.settlementVoucherUrls ??
    row.voucherUrls ??
    row.settlementVoucherUrlList;
  if (Array.isArray(arr) && arr.length) {
    return arr.map((u) => String(u).trim()).filter(Boolean);
  }
  const str =
    row.settlementVoucherUrl ??
    row.settlementVoucherUrlsStr ??
    row.voucherUrlsStr;
  if (str != null && String(str).trim() !== "") {
    return String(str)
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function fileListFromUrls(urls) {
  return urls.map((url, i) => {
    let base = "";
    try {
      base = decodeURIComponent(url.split("/").pop() || "");
    } catch {
      base = url.split("/").pop() || "";
    }
    const name = base || "\u51ed\u8bc1" + (i + 1);
    return {
      name,
      url,
      status: "success",
      response: { code: 200, data: { url } },
    };
  });
}

function fileListFromAttachments(attachments) {
  if (!Array.isArray(attachments) || !attachments.length) return [];
  return attachments
    .filter((a) => a && a.attachmentUrl)
    .slice(0, 10)
    .map((a, i) => {
      const url = String(a.attachmentUrl).trim();
      const name =
        (a.attachmentName != null && String(a.attachmentName).trim()) ||
        "\u51ed\u8bc1" + (i + 1);
      return {
        name,
        url,
        status: "success",
        response: { code: 200, data: { url } },
      };
    });
}

function beforeUpload(rawFile) {
  const name = rawFile?.name || "";
  if (!ALLOW_EXT.test(name)) {
    proxy.$modal?.msgWarning?.("仅支持 .png、.jpg、.pdf 格式");
    return false;
  }
  return true;
}

function handleFileSuccess(response, file, list) {
  fileList.value = list;
  const { code } = response || {};
  if (code !== 200) {
    proxy.$modal?.msgWarning?.(`${file.name}上传失败`);
    file.status = "error";
    syncVoucherField();
    formRef.value?.validateField?.("voucherUrls");
    return;
  }
  syncVoucherField();
  nextTick(() => {
    formRef.value?.validateField?.("voucherUrls");
  });
}

function handleFileError(_err, file, list) {
  fileList.value = list;
  syncVoucherField();
  proxy.$modal?.msgWarning?.(`${file.name}上传失败`);
}

function handleExceed() {
  proxy.$modal?.msgWarning?.("每次最多上传10个文件");
}

function handleRemove(_file, list) {
  fileList.value = list;
  syncVoucherField();
  nextTick(() => formRef.value?.validateField?.("voucherUrls"));
}

function resetFormOnly() {
  drawerMode.value = MODE_SETTLEMENT_COMPLETE;
  form.amcSettlementTime = undefined;
  form.voucherUrls = "";
  fileList.value = [];
  submitting.value = false;
  formRef.value?.clearValidate?.();
}

function opendrawer(row, mode = MODE_SETTLEMENT_COMPLETE) {
  if (!row) return;
  resetFormOnly();
  currentRow.value = { ...row };
  drawerMode.value =
    mode === MODE_EDIT_SETTLEMENT_MESSAGE
      ? MODE_EDIT_SETTLEMENT_MESSAGE
      : MODE_SETTLEMENT_COMPLETE;

  if (drawerMode.value === MODE_EDIT_SETTLEMENT_MESSAGE) {
    form.amcSettlementTime = pickExistingSettlementDate(row);
    const existing = parseExistingVoucherUrls(row);
    fileList.value = fileListFromUrls(existing);
    syncVoucherField();

    const monthRepaymentId =
      row.monthRepaymentId ?? row.monthRepaymentID ?? row.monthRepayId ?? row.id;
    if (!monthRepaymentId) {
      drawerVisible.value = true;
      nextTick(() => formRef.value?.clearValidate?.());
      return;
    }

    assetPackageRepaymentSettlementInfo({ monthRepaymentId })
      .then((res) => {
        const info = res?.data ?? res ?? {};
        if (!info || typeof info !== "object") return;
        form.amcSettlementTime = pickExistingSettlementDate(info) ?? form.amcSettlementTime;
        const attachList = fileListFromAttachments(info.attachments);
        if (attachList.length) {
          fileList.value = attachList;
          syncVoucherField();
          return;
        }

        const urls = parseExistingVoucherUrls(info);
        if (urls.length) {
          fileList.value = fileListFromUrls(urls);
          syncVoucherField();
        }
      })
      .catch(() => {});
  }

  drawerVisible.value = true;
  nextTick(() => formRef.value?.clearValidate?.());
}

function close() {
  drawerVisible.value = false;
}

function handleClosed() {
  currentRow.value = null;
  resetFormOnly();
}

function submit() {
  syncVoucherField();
  formRef.value?.validate?.(async (valid) => {
    if (!valid) return;
    const voucherUrls = urlsFromFileList();
    if (!voucherUrls.length) {
      proxy.$modal?.msgWarning?.("请上传结算凭证");
      return;
    }

    const monthRepaymentId =
      currentRow.value?.monthRepaymentId ??
      currentRow.value?.monthRepaymentID ??
      currentRow.value?.monthRepayId ??
      currentRow.value?.id;

    const attachments = fileList.value
      .filter((f) => {
        const ok =
          f?.status === "success" &&
          f?.response &&
          f.response.code === 200 &&
          f.response.data &&
          f.response.data.url;
        return Boolean(ok);
      })
      .slice(0, 10)
      .map((f) => ({
        attachmentUrl: f.response.data.url,
        attachmentName: f.name,
      }));

    submitting.value = true;
    const payload = {
      monthRepaymentId,
      amcSettlementTime: form.amcSettlementTime,
      attachments,
    };
    try {
      const apiFn =
        drawerMode.value === MODE_EDIT_SETTLEMENT_MESSAGE
          ? assetPackageRepaymentUpdateSettlementMessage
          : assetPackageRepaymentSettlementComplete;
      const res = await apiFn(payload);
      if (res?.code !== 200) {
        proxy.$modal?.msgError?.(res?.msg || "操作失败");
        return;
      }
      proxy.$modal?.msgSuccess?.(
        drawerMode.value === MODE_EDIT_SETTLEMENT_MESSAGE
          ? "修改成功"
          : "结算完成"
      );
      drawerVisible.value = false;
      emit("success");
    } catch (e) {
      const msg =
        e?.response?.data?.msg || e?.message || "请求失败，请检查接口配置";
      proxy.$modal?.msgError?.(msg);
    } finally {
      submitting.value = false;
    }
  });
}

defineExpose({ opendrawer });
</script>

<style lang="scss" scoped>
.drawer-body {
  padding-right: 6px;
}

.readonly-text {
  color: var(--el-text-color-regular);
  word-break: break-all;
}

.upload-content {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
