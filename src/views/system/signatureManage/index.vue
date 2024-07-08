<template>
  <div class="app-container">
    <el-form inline :model="queryParams" ref="queryRef" label-width="90px">
      <el-form-item label="签章名称" prop="signName">
        <el-input
          style="width: 240px"
          v-model="queryParams.signName"
          placeholder="请输入签章名称"
        />
      </el-form-item>
      <el-form-item label="签章类型" prop="signType">
        <el-select
          style="width: 240px"
          v-model="queryParams.signType"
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
      <el-form-item label="签章ID" prop="signCode">
        <el-input
          style="width: 240px"
          v-model="queryParams.signCode"
          placeholder="请输入签章ID"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          style="width: 240px"
          v-model="queryParams.status"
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
      <el-button type="primary" @click="searchData">搜索</el-button>
      <el-button @click="resetSearch">重置</el-button>
    </div>

    <div class="btn-box">
      <el-button type="primary" @click="changAddSignature(0)">添加签章</el-button>
      <el-button type="primary" @click="exprotData">批量导出</el-button>
    </div>

    <el-table class="mt20" :data="dataList" v-loading="loading">
      <el-table-column type="selection" align="center" />
      <el-table-column label="签章名称" prop="signName" key="signName" align="center" />
      <el-table-column label="签章类型" align="center">
        <template #default="{ row }">
          <span>{{ ["公司章", "个人章"][row.signType] }}</span>
        </template>
      </el-table-column>
      <el-table-column label="签章ID" prop="signCode" key="signCode" align="center" />
      <el-table-column label="状态" align="center">
        <template #default="{ row }">
          <span>{{ ["启用", "禁用"][row.status] }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="备注"
        prop="remark"
        key="remark"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        label="修改时间"
        prop="updateTime"
        key="updateTime"
        align="center"
      />
      <el-table-column label="操作" align="center">
        <template #default="{ row }">
          <el-button
            type="text"
            v-if="checkPermi(['system:signatureManage:edit'])"
            @click="changAddSignature(1, row)"
            >修改</el-button
          >
          <el-button
            type="text"
            v-if="checkPermi(['system:signatureManage:delete'])"
            @click="remove(row)"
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
    <addSignatureVue @getList="getList" ref="addSignatureRef" />
  </div>
</template>

<script setup>
import { checkPermi } from "@/utils/permission";
import addSignatureVue from "./dialog/addSignature.vue";
import { ElLoading } from "element-plus";
import {
  getSignList,
  removeSignList,
  exportSignList,
} from "@/api/system/signatureManage";

const { proxy } = getCurrentInstance();

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  signName: undefined,
  signType: undefined,
  signCode: undefined,
  status: undefined,
});

const typeSelectData = ref([
  { id: 0, title: "公司章" },
  { id: 1, title: "个人章" },
]);

const statusSelectData = ref([
  { id: 1, title: "禁用" },
  { id: 0, title: "启用" },
]);

const dataList = ref([]);
const total = ref(0);
const loading = ref(false);

const getList = () => {
  loading.value = true;
  getSignList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
};
getList();

const searchData = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetSearch = () => {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    signName: undefined,
    signType: undefined,
    signCode: undefined,
    status: undefined,
  };
  getList();
};

//删除
function remove(row) {
  proxy.$modal
    .confirm("本次操作将会删除，是否继续？")
    .then(() => {
      loading.value = true;
      return removeSignList({ id: row.id });
    })
    .then(() => {
      proxy.$modal.msgSuccess("删除成功！");
      getList();
    })
    .finally((err) => {
      loading.value = false;
    });
}

const exprotData = () => {
  delete queryParams.value.pageNum;
  delete queryParams.value.pageSize;
  const loading = ElLoading.service({
    lock: true,
    text: "正在下载",
    background: "rgba(0, 0, 0, 0.7)",
  });
  exportSignList(queryParams.value)
    .then((res) => {
      const link = document.createElement("a");
      const blob = new Blob([res]);
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute("download", `数据表${+new Date()}.xlsx`);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    })
    .finally(() => {
      loading.close();
    });
};

const changAddSignature = (value, tableRow) => {
  tableRow
    ? proxy.$refs["addSignatureRef"].openDialog(value, tableRow)
    : proxy.$refs["addSignatureRef"].openDialog(value);
};
</script>

<style lang="scss" scoped>
.search-box {
  width: 100%;
  text-align: center;
}
</style>

<style>
.el-popper.is-dark {
  max-width: 600px;
}
</style>
