<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="110px"
    >
      <el-form-item label="客户姓名">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入客户姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="身份证号">
        <el-input
          v-model="queryParams.clientIdNum"
          placeholder="身份证号"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="开户行">
        <el-input
          v-model="queryParams.bankName"
          placeholder="开户行"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="1对1专属账号">
        <el-input
          v-model="queryParams.exclusiveAccount"
          placeholder="请输入1对1专属账号"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资产批次号">
        <el-select
          v-model="queryParams.batchNo"
          placeholder="请选择资产批次号"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 240px"
          @visible-change="loadBatchOptions"
        >
          <el-option
            v-for="item in batchOptions"
            :key="item.batchNum"
            :label="item.batchNum"
            :value="item.batchNum"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="antiShake(resetQuery)"
          >重置</el-button
        >
      </el-form-item>
    </el-form>

    <el-row class="mb8">
      <el-col :span="2.5" class="mr10">
        <el-button
          v-hasPermi="['finance:exclusiveRepayAccount:del']"
          type="danger"
          plain
          :disabled="selectedIds.length === 0"
          :loading="loading"
          @click.stop="deleteSelected()"
          >批量删除</el-button
        >
      </el-col>
    </el-row>

    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      @selection-change="handleSelectionChange"
      :data="dataList"
    >
      <el-table-column
        type="selection"
        width="55"
        align="center"
        key="selection"
      />
      <el-table-column
        label="资产批次"
        align="center"
        key="batchNo"
        prop="batchNo"
        show-overflow-tooltip
      />
      <el-table-column
        label="姓名"
        align="center"
        key="clientName"
        prop="clientName"
        show-overflow-tooltip
      />
      <el-table-column
        label="身份证"
        align="center"
        key="clientIdNum"
        prop="clientIdNum"
        show-overflow-tooltip
      />
      <el-table-column
        label="开户行"
        prop="bankName"
        key="bankName"
        align="center"
      />

      <el-table-column
        label="账号名称"
        align="center"
        key="accountName"
        prop="accountName"
        width="250"
        show-overflow-tooltip
      />
      <el-table-column
        label="专属账号"
        align="center"
        key="exclusiveAccount"
        prop="exclusiveAccount"
        width="250"
        show-overflow-tooltip
      />
      <el-table-column label="操作" fixed="right" width="210px">
        <template #default="{ row }">
          <el-button
            type="primary"
            v-hasPermi="['finance:exclusiveRepayAccount:uoload']"
            link
            @click="handleUpload(row, 1)"
            >更换账号</el-button
          >
          <el-button
            type="primary"
            v-hasPermi="['finance:exclusiveRepayAccount:record']"
            link
            @click="handleRecord(row, 2)"
            >修改记录</el-button
          >
          <el-button
            type="primary"
            v-hasPermi="['finance:exclusiveRepayAccount:del']"
            link
            @click.stop="deleteSelected(row)"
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
    <!-- 更换账号 -->
    <addAccountDialog @getList="getList" ref="addAccountDialogRef" />
    <!-- 修改记录 -->
    <modifyRecordDialog ref="modifyRecordDialogRef" />
  </div>
</template>
<script setup name="ExclusiveRepayAccount">
import addAccountDialog from "./dialog/addExclusiveRepayAccount.vue";
import modifyRecordDialog from "./dialog/modifyRecord.vue";
import {
  getAccountListApi,
  delAccountApi,
  updateExclusiveAccountApi,
} from "@/api/finance/exclusiveRepayAccount";
import { selectBatchNumPackage } from "@/api/investorMgmt/investorMgmtindex";
//全局参数
const router = useRouter();
const { proxy } = getCurrentInstance();
//请求参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    accountName: undefined,
    idCardNumber: undefined,
    bankName: undefined,
    accountNumber: undefined,
  },
});
//列表参数
const batchOptions = ref([]);
const dataList = ref([]);
const loading = ref(false);
const total = ref(0);
const multipleTableRef = ref(null);
const selectedIds = ref([]);
const { queryParams } = toRefs(data);
//请求数据
function getList() {
  loading.value = true;
  getAccountListApi(queryParams.value)
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      dataList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

//更换账号
function handleUpload(row) {
  proxy.$refs["addAccountDialogRef"].opendialog(row.id);
}

// 加载资产批次号选项
function loadBatchOptions() {
  if (batchOptions.value.length > 0) return;

  selectBatchNumPackage()
    .then((res) => {
      // 将数据转换为包含 batchNo、packageName 和 displayLabel 的对象数组
      batchOptions.value = res.data || [];
    })
    .catch((err) => {
      console.error("加载资产批次号选项失败:", err);
    });
}

//修改记录
function handleRecord(row) {
  proxy.$refs["modifyRecordDialogRef"].opendialog(row);
}

//批量删除
function deleteSelected(row = null) {
  let data = {};
  if (row) {
    data.ids = [row.id];
  } else {
    data.ids = selectedIds.value;
  }
  proxy.$modal
    .confirm("删除后相关信息将无法恢复，是否确定删除？")
    .then(function () {
      loading.value = true;
      delAccountApi(data)
        .then(() => {
          getList();
          proxy.$modal.msgSuccess("操作成功！");
        })
    }).finally(() => {
      loading.value = false;
    });
}

//多选框选中事件
function handleSelectionChange(selection) {
  selectedIds.value = selection.map((item) => item.id);
}

//查询数据
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//导出
function exprotAccount() {
  proxy.download(
    "/caseManage/financial/account/export",
    {
      bankName: queryParams.value.bankName,
      accountStatus: queryParams.value.accountStatus,
    },
    `tpl_银行账户数据.xlsx`
  );
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    accountName: undefined,
    idCardNumber: undefined,
    bankName: undefined,
    accountNumber: undefined,
  };
  getList();
}
</script>
<style lang="scss" scoped></style>
