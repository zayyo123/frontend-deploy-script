<template>
  <div class="app-container">
    <el-form inline :model="queryParams" ref="queryRef" label-width="90px">
      <el-form-item label="签章名称" prop="signatureName">
        <el-input
          style="width: 240px"
          v-model="queryParams.signatureName"
          placeholder="请输入签章名称"
        />
      </el-form-item>
      <el-form-item label="签章类型" prop="signatureType">
        <el-select
          style="width: 240px"
          v-model="queryParams.signatureType"
          placeholder="请选择签章类型"
        >
          <el-option
            v-for="item in typeSelectData"
            :key="item.id"
            :value="item.id"
            :label="item.title"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="签章ID" prop="signatureId">
        <el-input
          style="width: 240px"
          v-model="queryParams.signatureId"
          placeholder="请输入签章ID"
        />
      </el-form-item>
      <el-form-item label="状态" prop="">
        <el-select
          style="width: 240px"
          v-model="queryParams.signatureStatus"
          placeholder="请选择状态"
        >
          <el-option
            v-for="item in statusSelectData"
            :key="item.id"
            :value="item.id"
            :label="item.title"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <div class="search-box mt10 mb20">
      <el-button @click="resetSearch">重置</el-button>
      <el-button type="primary" @click="searchData">搜索</el-button>
    </div>

    <div class="btn-box">
      <el-button type="primary" @click="changAddSignature">添加签章</el-button>
      <el-button type="primary">批量导出</el-button>
    </div>

    <el-table class="mt20" :data="dataTable">
      <el-table-column type="selection" prop="" key="" align="center" />
      <el-table-column label="签章名称" prop="" key="" align="center" />
      <el-table-column label="签章类型" prop="" key="" align="center" />
      <el-table-column label="签章ID" prop="" key="" align="center" />
      <el-table-column label="状态" prop="" key="" align="center" />
      <el-table-column label="备注" prop="" key="" align="center" />
      <el-table-column label="修改时间" prop="" key="" align="center" />
      <el-table-column label="操作" prop="" key="" align="center">
        <template #default>
          <el-button type="text" v-if="checkPermi(['system:signatureManage:edit'])"
            >修改</el-button
          >
          <el-button type="text" v-if="checkPermi(['system:signatureManage:delete'])"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加签章 -->
    <addSignatureVue ref="addSignatureRef" />
  </div>
</template>

<script setup>
import { checkPermi } from "@/utils/permission";
import addSignatureVue from "./dialog/addSignature.vue";

const { proxy } = getCurrentInstance();

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  signatureName: undefined,
  signatureType: undefined,
  signatureId: undefined,
  signatureStatus: undefined,
});

const typeSelectData = ref([
  { id: 1, title: "公司章" },
  { id: 2, title: "个人章" },
]);

const statusSelectData = ref([
  { id: 1, title: "禁用" },
  { id: 2, title: "启用" },
]);

const dataTable = ref([]);
const total = ref(0);
const loading = ref(false);

const getList = () => {};

const searchData = () => {};

const resetSearch = () => {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    signatureName: undefined,
    signatureType: undefined,
    signatureId: undefined,
    signatureStatus: undefined,
  };
};

const changAddSignature = () => {
  proxy.$refs["addSignatureRef"].openDialog();
};
</script>

<style lang="scss" scoped>
.search-box {
  width: 100%;
  text-align: center;
}
</style>
