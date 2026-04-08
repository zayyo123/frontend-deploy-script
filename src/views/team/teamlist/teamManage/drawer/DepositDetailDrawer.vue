<template>
  <el-drawer
    v-model="visible"
    title="保证金详情"
    size="900px"
    append-to-body
    destroy-on-close
  >
    <div class="drawer-body">
      <el-form label-width="200px" class="deposit-form">
        <el-row :gutter="20">
          <el-col
            :span="Number(detail.needDeposit) === 0 ? 15 : 9"
            class="deposit-left"
          >
            <el-form-item label="机构名称">
              <span class="readonly-text">{{ detail.teamName || "--" }}</span>
            </el-form-item>
            <el-form-item label="是否需要缴纳保证金">
              <span class="readonly-text">{{ formatYesNo(detail.needDeposit) }}</span>
            </el-form-item>
            <el-form-item label="备注"    v-if="Number(detail.needDeposit) === 0">
              <span class="readonly-text">{{ detail.remark || "--" }}</span>
            </el-form-item>

            <el-form-item
              v-if="Number(detail.needDeposit) === 0"
              label="特殊报备附件"
            >
              <div v-if="reportingAttachmentFiles.length" class="attachment-list">
                <div
                  v-for="(file, idx) in reportingAttachmentFiles"
                  :key="file.id || file.fileId || file.url || file.fileUrl || `reporting-${idx}`"
                  class="attachment-item"
                >
                  <el-link
                    type="primary"
                    :underline="false"
                    @click.prevent="downloadAttachment(file)"
                  >
                    {{ file.name || file.fileName || `附件${idx + 1}` }}
                  </el-link>
                </div>
              </div>
              <span v-else class="readonly-text">--</span>
            </el-form-item>

            <template v-if="Number(detail.needDeposit) === 1">
              <el-form-item label="是否更换主体">
                <span class="readonly-text">{{ formatYesNo(detail.isMainSubject) }}</span>
              </el-form-item>
              <el-form-item label="要求保证金金额">
                <span class="readonly-text">{{ formatMoney(detail.requiredAmount) }}</span>
              </el-form-item>
              <el-form-item label="实际缴纳的保证金金额">
                <span class="readonly-text">{{ formatMoney(detail.actualAmount) }}</span>
              </el-form-item>
              <el-form-item label="保证金缴纳主体">
                <span class="readonly-text">{{ detail.depositSubject || "--" }}</span>
              </el-form-item>
              <el-form-item label="保证金缴纳方式">
                <span class="readonly-text">{{ detail.depositMethod || "--" }}</span>
              </el-form-item>
              <el-form-item label="保证金缴纳的时间">
                <span class="readonly-text">{{ detail.depositDate || "--" }}</span>
              </el-form-item>
              <el-form-item label="保证金是否开收据">
                <span class="readonly-text">{{ formatYesNo(detail.depositNeedReceipt) }}</span>
              </el-form-item>
              <el-form-item label="收据流程时间">
                <span class="readonly-text">{{ detail.depositReceiptProcessDate || "--" }}</span>
              </el-form-item>
              <el-form-item label="是否收到委托账号信息清理书">
                <span class="readonly-text">{{ formatYesNo(detail.receivedAccountCleanupDoc) }}</span>
              </el-form-item>
              <el-form-item label="收到委托账号信息清理书时间">
                <span class="readonly-text">{{ detail.receivedAccountCleanupDocDate || "--" }}</span>
              </el-form-item>
            </template>
          </el-col>

          <el-col v-if="Number(detail.needDeposit) === 1" :span="10">
              <el-form-item label="保证金缴纳的电子凭证">
                <div v-if="voucherFiles.length" class="attachment-list">
                  <div
                    v-for="(file, idx) in voucherFiles"
                    :key="file.id || file.fileId || file.url || file.fileUrl || `voucher-${idx}`"
                    class="attachment-item"
                  >
                    <el-link
                      type="primary"
                      :underline="false"
                      @click.prevent="downloadAttachment(file)"
                    >
                      {{ file.name || file.fileName || `附件${idx + 1}` }}
                    </el-link>
                  </div>
                </div>
                <span v-else class="readonly-text">--</span>
              </el-form-item>
              <el-form-item label="保证金收据">
                <div v-if="receiptFiles.length" class="attachment-list">
                  <div
                    v-for="(file, idx) in receiptFiles"
                    :key="file.id || file.fileId || file.url || file.fileUrl || `receipt-${idx}`"
                    class="attachment-item"
                  >
                    <el-link
                      type="primary"
                      :underline="false"
                      @click.prevent="downloadAttachment(file)"
                    >
                      {{ file.name || file.fileName || `附件${idx + 1}` }}
                    </el-link>
                  </div>
                </div>
                <span v-else class="readonly-text">--</span>
              </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">关闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="DepositDetailDrawer">
import { computed, reactive, ref, watch, getCurrentInstance } from "vue";
import { getTeamDepositById } from "@/api/team/deposit";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  depositId: { type: [String, Number], default: "" },
  teamName: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue"]);

const { proxy } = getCurrentInstance();

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const detail = reactive({
  teamName: "",
  needDeposit: "",
  isMainSubject: "",
  requiredAmount: "",
  actualAmount: "",
  depositSubject: "",
  depositMethod: "",
  depositDate: "",
  depositNeedReceipt: "",
  depositReceiptProcessDate: "",
  receivedAccountCleanupDoc: "",
  receivedAccountCleanupDocDate: "",
  remark: "",
});

const voucherFiles = ref([]);
const receiptFiles = ref([]);
const reportingAttachmentFiles = ref([]);

function resetData() {
  Object.keys(detail).forEach((k) => (detail[k] = ""));
  voucherFiles.value = [];
  receiptFiles.value = [];
  reportingAttachmentFiles.value = [];
}

async function fetchDetail() {
  if (!props.depositId) return;
  try {
    const res = await getTeamDepositById({ id: props.depositId });
    const data = res?.data || {};
    detail.teamName = props.teamName || data.teamName || "";
    detail.needDeposit = data.needDeposit ?? "";
    detail.isMainSubject = data.changeSubject ?? "";
    detail.requiredAmount = data.requiredAmount ?? "";
    detail.actualAmount = data.actualAmount ?? "";
    detail.depositSubject = data.paySubject ?? "";
    detail.depositMethod = data.payMethod ?? "";
    detail.depositDate = data.payTime ?? "";
    detail.depositNeedReceipt = data.needReceipt ?? "";
    detail.depositReceiptProcessDate = data.receiptProcessTime ?? "";
    detail.receivedAccountCleanupDoc = data.receivedClearance ?? "";
    detail.receivedAccountCleanupDocDate = data.clearanceReceiveTime ?? "";
    detail.remark = data.remark ?? data.notes ?? "";

    voucherFiles.value = data.marginPayVouchers || [];
    receiptFiles.value = data.marginReceipts || [];
    // 特殊报备附件：兼容新老字段口径
    reportingAttachmentFiles.value =
      data.reportingAttachment || data.marginRefundVouchers || [];
  } catch (error) {
    proxy?.$modal?.msgError?.("获取保证金详情失败");
    resetData();
  }
}

function formatYesNo(val) {
  if (val === 1 || val === "1" || val === true) return "是";
  if (val === 0 || val === "0" || val === false) return "否";
  return "--";
}

function formatMoney(val) {
  if (val === 0 || val === "0") return "0 元";
  if (!val) return "--";
  return `${val} 元`;
}

function downloadAttachment(file) {
  const url = file?.url || file?.fileUrl;
  if (url) {
    window.open(url);
    return;
  }

  const id = file?.id || file?.fileId;
  if (id && proxy?.download) {
    const name = file?.name || file?.fileName || "附件";
    const api = file?.downloadApi || "/team/deposit/download";
    proxy.download(api, { id }, name);
    return;
  }

  proxy?.$modal?.msgWarning?.("该附件缺少下载地址");
}

watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      resetData();
      fetchDetail();
    } else {
      resetData();
    }
  }
);
</script>

<style scoped>
.drawer-body {
  padding-right: 8px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.readonly-text {
  color: #606266;
  line-height: 32px;
  display: inline-block;
  max-width: 100%;
  word-break: break-all;
}

.attachment-list {
  width: 100%;
  max-height: 260px;
  overflow-y: auto;
}

.attachment-item {
  padding: 8px 6px;
  border-bottom: 1px solid #ebeef5;
  text-align: left;
}

.attachment-item:last-child {
  border-bottom: none;
}

.attachment-item:hover {
  background: #f5f7fa;
  border-radius: 4px;
}

::deep(.deposit-left .el-form-item__content) {
  min-width: 350px;
}

::deep(.deposit-form .el-form-item) {
  margin-bottom: 28px;
}
</style>

