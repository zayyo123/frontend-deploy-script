<template>
  <div>
    <div class="stamp-item" v-for="item in labelList" :key="item.id">
      <caseLabel :code="item.legalKey" />
      <el-input
        class="mr10 ml10"
        v-model="item.legalVal"
        style="width: 200px"
        @blur="save(item)"
        :disabled="!checkPermi(['system:label:edit'])"
      ></el-input>
      <el-switch
        class="myswitch"
        v-model="item.state"
        active-color="#2ECC71"
        :active-value="0"
        :inactive-value="1"
        active-text="开"
        inactive-text="关"
        @change="change(item)"
        v-if="checkPermi(['system:label:status'])"
      ></el-switch>
    </div>
  </div>
</template>

<script setup>
import caseLabel from "@/components/CaseLabel/index.vue";
import { getLabel, updateLabel } from "@/api/system/legal/label";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance();

const labelList = ref([]);

function getLabelInfo() {
  getLabel().then((res) => {
    labelList.value = res.data;
  });
}
getLabelInfo();

//修改
function save(item) {
  let req = {
    legalKey: item.legalKey,
    legalVal: item.legalVal,
    state: item.state,
  };
  updateLabel(req)
    .then(() => {
      proxy.$modal.msgSuccess("已保存！");
    })
    .catch(() => {
      getLabelInfo();
    });
}

//开关
function change(item) {
  let req = {
    legalKey: item.legalKey,
    legalVal: item.legalVal,
    state: item.state,
  };
  updateLabel(req)
    .then(() => {
      //proxy.$modal.msgSuccess("已保存！")
    })
    .catch(() => {
      getLabelInfo();
    });
}
</script>

<style scoped>
.stamp-item {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 15px;
}
.icon-flag {
  font-size: 16px;
}
</style>
