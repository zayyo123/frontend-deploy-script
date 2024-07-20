<template>
  <div>
    <div class="baidu-map-key">
      <span>百度地图密钥</span>
      <el-input
        class="ml10 mr20"
        v-model="form.legalVal"
        :maxlength="50"
        style="width: 280px"
        placeholder="请输入百度地图密钥"
        onkeyup="value=value.replace(/\s/g, '')"
        oninput="value=value.replace(/\s/g, '')"
      />
      <el-button type="primary" :loading="loading" @click="submit">保存</el-button>
    </div>
    <div style="font-size: 14px">注：百度地图的密钥的设置是用用于系统的外访功能！</div>
  </div>
</template>
<script setup>
import { getBaiduMapKey, updateBaiduMapKey } from "@/api/system/legal/baiduMap";
const { proxy } = getCurrentInstance();
const loading = ref(false);
const form = ref({ key: undefined });
function submit() {
  loading.vlaue = true;
  const req = {
    key: form.value.legalVal
  };
  updateBaiduMapKey(req)
    .then((res) => {
      if (res.code == 200) {
        proxy.$modal.msgSuccess("操作成功！");
      }
    })
    .finally(() => (loading.vlaue = false));
}

getBaiduMapKeyFun();
function getBaiduMapKeyFun() {
  loading.vlaue = true;
  getBaiduMapKey()
    .then((res) => {
      form.value = res.data;
    })
    .finally(() => (loading.vlaue = false));
}
</script>
<style lang="scss" scoped>
.baidu-map-key {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}
</style>
