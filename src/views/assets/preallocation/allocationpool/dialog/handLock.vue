<template>
  <el-dialog
    title="提示"
    v-model="open"
    width="900px"
    append-to-body
    :before-close="cancel"
  >
    <el-table :data="data">
      <el-table-column type="index" width="50" label="锁定结果预览">
        <el-table-column label="所选案件总量" prop="totalNum" />
        <el-table-column prop="successNum" label="">
          <template #header>
            <div style="display: flex;align-items: center;">
              <span class="mr10">预计锁定成功数量</span>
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
        <el-table-column label="预计锁定失败数量" prop="failNum" />
      </el-table-column>
    </el-table>
    <div class="textRed mt20">
      此操作会将案件的预分案状态变更为已锁定，是否继续？
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { lockCount, lock } from "@/api/assets/preallocation/allocationpool.js";
const data = ref([]);
const open = ref(false);
const cancel = () => {
  open.value = false;
};

const openDialog = (params) => {
  open.value = true;
  lockCount(params).then(res => {
    // API 返回的是对象，需要包装成数组给表格使用
    data.value = [res.data];
  });
};

defineExpose({
  openDialog,
});

const confirm = () => {
  lock(data.value).then(res => {
    console.log(res);
  });
};
</script>
<style scoped>
.textRed {
  color: #e62121;
}
</style>