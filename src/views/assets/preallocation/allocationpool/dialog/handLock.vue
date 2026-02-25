<template>
  <el-dialog
    title="提示"
    v-model="open"
    width="900px"
    append-to-body
    :before-close="cancel"
  >
    <el-table :data="data" v-loading="loading">
      <el-table-column type="index" width="50" label="锁定结果预览">
        <el-table-column label="所选案件总量" prop="totalNum" />
        <el-table-column prop="successNum" label="预计锁定成功数量">
        </el-table-column>
        <el-table-column label="预计锁定失败数量" prop="failNum" >
          <template #header>
            <div style="display: flex;align-items: center;">
              <span class="mr10">预计锁定失败数量</span>
              <el-tooltip effect="light" placement="bottom-start">
                <div>
                  <svg-icon
                    class="hint-item text-warning"
                    icon-class="question"
                  />
                </div>
                <template #content>
                  <div class="info-tip">
                    <el-icon class="info-tip-icon" :size="16">
                      <warning-filled />
                    </el-icon>
                    <div>
                      <p>
                        预计锁定失败数量，指的是案件预分案到任务中且所在任务已启动但未执行完成，系统不允许锁定其中的案件
                      </p>
                    </div>
                  </div>
                </template>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table-column>
    </el-table>
    <div class="textRed mt20">
      此操作会将案件的预分案状态变更为已锁定，是否继续？
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm" :loading="submitLoading">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { getCurrentInstance } from 'vue';
import { lockCount, lock } from "@/api/assets/preallocation/allocationpool.js";

const { proxy } = getCurrentInstance();
const data = ref([]);
const open = ref(false);
const loading = ref(false);
const requestParams = ref({});
const submitLoading = ref(false);
const emit = defineEmits(["getList"]);
const cancel = () => {
  requestParams.value = {};
  data.value = [];
  open.value = false;
};


const openDialog = (paramData) => {
  open.value = true;
  loading.value = true;
  requestParams.value = paramData;
  lockCount(paramData).then(res => {
    // API 返回的是对象，需要包装成数组给表格使用
    data.value = [res.data];
  }).finally(() => {
    loading.value = false;
  });
};

defineExpose({
  openDialog,
});

const confirm = () => {
  submitLoading.value = true;
  lock(requestParams.value).then(res => {
    proxy.$modal.msgSuccess("锁定成功");
    emit("getList");
    cancel();
  }).catch(err => {
    proxy.$modal.msgError(err.message || "锁定失败");
  }).finally(() => {
    submitLoading.value = false;
  });
};
</script>
<style scoped>
.textRed {
  color: #e62121;
}
</style>