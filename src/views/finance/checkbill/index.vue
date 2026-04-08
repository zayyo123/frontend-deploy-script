<template>
  <div class="app-container">
    <el-row :gutter="10" class="h32">
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['finance:checkbill:import']"
          type="primary"
          plain
          icon="Upload"
          @click="handleAdd"
          :disabled="loading"
          >导入对账单</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['finance:checkbill:config']"
          type="warning"
          plain
          icon="Setting"
          @click="handleConfig"
          :disabled="loading"
          >自动对账配置</el-button
        >
      </el-col>
      <right-toolbar
        @queryTable="getList"
        :columns="columns"
        :types="[2, 3]"
      ></right-toolbar>
    </el-row>
    <!-- <div class="mt10 button-right-container" v-if="switchStatus">
      <el-button
          v-hasPermi="['finance:checkbill:import']"
          type="primary"
          plain
          @click="handleAutoApproval(1)"
          :disabled="loading"
          >开始全局自动对账</el-button
        >
    </div> -->

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabClick">
      <el-tab-pane label="全部" name="全部"> </el-tab-pane>
      <el-tab-pane label="未开始" name="0"> </el-tab-pane>
      <el-tab-pane label="进行中" name="1"> </el-tab-pane>
      <el-tab-pane label="暂停中" name="3"> </el-tab-pane>
      <el-tab-pane label="已撤销" name="4"> </el-tab-pane>
      <el-tab-pane label="已完成" name="2"> </el-tab-pane>
    </el-tabs>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column
        label="批次ID"
        align="center"
        key="batchNumId"
        prop="batchNumId"
        show-overflow-tooltip
        v-if="columns[0].visible"
      />
      <el-table-column
        label="导入时间"
        align="center"
        key="createTime"
        prop="createTime"
        show-overflow-tooltip
        v-if="columns[1].visible"
      />
      <el-table-column
        label="导入成功数量"
        align="center"
        key="importNum"
        prop="importNum"
        show-overflow-tooltip
        v-if="columns[2].visible"
      >
        <template #default="{ row }">
          {{ (row.importNum || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="导入人员"
        align="center"
        key="createBy"
        prop="createBy"
        show-overflow-tooltip
        v-if="columns[3].visible"
      />
      <el-table-column
        label="导入状态"
        align="center"
        key="importStateInfo"
        prop="importStateInfo"
        show-overflow-tooltip
        v-if="columns[4].visible"
      >
        <template #default="{ row }">
          <el-button
            v-if="row.importStateInfo === '失败' || row.importStateInfo === '部分成功'"
            type="primary"
            @click="dowImportReason(row)"
            link
            >{{ row.importStateInfo }}</el-button
          >
          <span v-else>{{ row.importStateInfo }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="失败重复"
        align="center"
        key="repeatFailNum"
        prop="repeatFailNum"
        show-overflow-tooltip
        v-if="columns[5].visible"
      />
      <el-table-column
        label="对账情况"
        align="center"
        key="arStateInfo"
        prop="arStateInfo"
        width="200px"
        v-if="columns[6].visible"
      >
        <template #default="{ row }">
          <!-- 对账状态，0-未开始，1-进行中，2-已完成，3-暂停中，4-已撤销 -->
          <el-progress
            v-if="row.arState === 1 || row.arState === 3"
            :percentage="row.autoApprovalProgress || 0"
          >
            <template #default="{ percentage }">
              <span>{{ percentage }}%</span>
              <span class="ml10">{{ row.arStateInfo }}</span>
            </template>
          </el-progress>
          <span v-else>{{ row.arStateInfo }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="自动对账成功数量"
        align="center"
        key="arSuccessNum"
        prop="arSuccessNum"
        show-overflow-tooltip
        v-if="columns[7].visible"
      >
        <template #default="{ row }">
          {{ (row.arSuccessNum || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="需要手动对账数量"
        align="center"
        key="arFailNum"
        prop="arFailNum"
        show-overflow-tooltip
        v-if="columns[8].visible"
      >
        <template #default="{ row }">
          {{ (row.arFailNum || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="源文件"
        align="center"
        key="sourceFileUrl"
        prop="sourceFileUrl"
        show-overflow-tooltip
        v-if="columns[9].visible"
      >
      <template #default="{row}">
          <span v-if="!row.sourceFileUrl || row.sourceFileUrl == ''">--</span>
          <span
            v-else-if="!checkPermi(['finance:checkbill:downsourceFile'])"
            class="text-warning"
            >您没有下载权限！</span
          >
          <el-button
            v-else
            type="primary"
            link
            @click="downsourceFile(row.sourceFileUrl)"
            >下载</el-button
          >
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="200px">
        <!-- 对账状态，0-未开始，1-进行中，2-已完成，3-暂停中，4-已撤销 -->
        <template #default="{ row }">
          <el-button
            v-if="
              (row.importState === 0 || row.importState === 2) &&
              row.arState !== 4 &&
              checkPermi(['finance:checkbill:cancel'])
            "
            type="primary"
            link
            @click="cancelImport(row)"
            >撤销</el-button
          >
          <el-button
            v-if="
              (row.importState === 0 || row.importState === 2) &&
              (row.arState === 0 || row.arState === 3) &&
              checkPermi(['finance:checkbill:autoApproval']) &&
              row.automaticReconciliationSwitch == '1'
            "
            type="primary"
            link
            @click="handleAutoApproval(1, row.id)"
            >开始自动对账</el-button
          >
          <el-button
            v-if="
              (row.importState === 0 || row.importState === 2) &&
              row.arState === 2 &&
              checkPermi(['finance:checkbill:downResult'])
            "
            type="primary"
            link
            @click="downResult(row.id)"
            >下载对账结果</el-button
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

    <el-dialog title="导入对账单" v-model="open" append-to-body width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="82px">
        <el-form-item label="对账单模板">
          <el-button type="primary" link @click="downTpl">下载模板</el-button>
        </el-form-item>
        <el-form-item label="对账单" prop="fileUrl">
          <el-input v-show="false" v-model="form.fileUrl"></el-input>
          <el-upload
            ref="uploadRef"
            class="upload-demo"
            :headers="upload.headers"
            :action="upload.url"
            :limit="1"
            :before-upload="beforeUpload"
            :on-change="handleEditChange"
            :before-remove="handleRemove"
            :on-success="handleFileSuccess"
            :auto-upload="false"
          >
            <template #trigger>
              <el-button type="primary">选择文件</el-button>
            </template>
            <el-button class="ml5" type="success" @click="submitUpload">
              上传到服务器
            </el-button>
            <template #tip>
              <div class="el-upload__tip">只能上传xlsx文件，且不超过100Mb</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="submitForm"
            >确 定</el-button
          >
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
    
    <!-- 自动对账配置抽屉 -->
    <auto-reconciliation-config-drawer ref="configDrawerRef" @refresh="getList" />
  </div>
</template>

<script setup name="Checkbill">
import { getToken } from "@/utils/auth";
import { getAutoReconciliationSwitch } from "@/api/finance/checkbill";
import { checkPermi } from "@/utils/permission";
import {
  checkbillList,
  importBill,
  revokeBill,
  openAutoApproval,
  closeAutoApproval,
} from "@/api/finance/checkbill";
import AutoReconciliationConfigDrawer from './drawer/autoReconciliationConfigDrawer.vue';
const { proxy } = getCurrentInstance();
const switchStatus = ref(false);//自动对账开关状态
const configDrawerRef = ref(null);
const activeTab = ref("全部");
const loading = ref(false);
const total = ref(0);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  arState: undefined,
});
const dataList = ref([]);
// 列显隐信息
const columns = ref([
  { key: 0, label: `批次ID`, visible: true },
  { key: 1, label: `导入时间`, visible: true },
  { key: 2, label: `导入成功数量`, visible: true },
  { key: 3, label: `导入人员`, visible: true },
  { key: 4, label: `导入状态`, visible: true },
  { key: 5, label: `失败重复`, visible: true },
  { key: 6, label: `对账情况`, visible: true },
  { key: 7, label: `自动对账成功数量`, visible: true },
  { key: 8, label: `需要手动对账数量`, visible: true },
  { key: 9, label: `源文件`, visible: true },
]);

const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});
const open = ref(false);
const subloading = ref(false);
const data = reactive({
  form: {},
  rules: {
    fileUrl: [{ required: true, message: "请上传对账单文件！", trigger: "blur" }],
  },
});
const { form, rules } = toRefs(data);

//导入对账单
function handleAdd() {
  open.value = true;
}

//tab
function tabClick() {
  nextTick(() => {
    handleQuery();
  });
}

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//获取列表
function getList() {
  //开始自动对账按钮是否显示
  // getAutoReconciliationSwitch().then((res)=>{
  //   switchStatus.value = res.data.automaticReconciliationSwitch == '1'
  // })
  loading.value = true;
  queryParams.value.arState = activeTab.value == "全部" ? undefined : activeTab.value;
  checkbillList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//下载导入失败
function dowImportReason(row) {
  if (row.failFileUrl && row.failFileUrl != "") {
    window.open(row.failFileUrl);
  } else {
    proxy.$modal.msgWarning("暂无失败原因文件可下载！");
  }
}

//下载源文件
function downsourceFile(url) {
  window.open(url);
}

//重置导入对账单模板
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    fileUrl: undefined,
    originalFilename: undefined,
  };
  proxy.$refs["uploadRef"].clearFiles();
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//下载模板
function downTpl() {
  proxy.download(
    "caseManage/case/download/downloadBillTemplate",
    {},
    `tpl_对账单模板.xlsx`
  );
}

//上传
function submitUpload() {
  proxy.$refs["uploadRef"].submit();
}

//上传前
function beforeUpload(file) {
  let fileType = file?.name?.split(".")?.[1];
  if (fileType !== "xlsx") {
    proxy.$modal.msgWarning("只能上传xlsx文件,请上传xlsx文件");
    return false;
  }
  if (file.size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning("文件大小不能超过100M,请重新选择文件后上传～");
    return false;
  }
}

//文件列表变化
function handleEditChange(file, fileList) {
  let fileType = file?.name?.split(".")?.[1];
  if (fileType !== "xlsx") {
    proxy.$modal.msgWarning("只能上传xlsx文件,请上传xlsx文件");
    fileList.pop();
    return false;
  }
  if (file.size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过100M!");
    fileList.pop();
    return false;
  }
}

//上传成功
const handleFileSuccess = (response, file, fileList) => {
  const { code, data } = response;
  if (code !== 200) {
    proxy.$modal.msgWarning(`文件《${file.name}》上传失败！`);
    file.status = "error";
    return false;
  } else {
    proxy.$modal.msgSuccess("文件上传成功！");
    form.value.fileUrl = data.url;
    form.value.originalFilename = file.name;
  }
};

//上传文件移除
function handleRemove(file, fileList) {
  form.value.fileUrl = "";
}

//提交导入对账单表单
function submitForm() {
  subloading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      importBill(form.value)
        .then(() => {
          proxy.$modal.msgSuccess("导入成功!");
          cancel();
          getList();
        })
        .catch(() => {
          subloading.value = false;
        })
        .finally(() => {
          subloading.value = false;
        });
    } else {
      subloading.value = false;
    }
  });
}

//撤销
function cancelImport(row) {
  proxy.$modal
    .confirm(
      "撤销后，如已关联的数据将解除关联，已审核的回款将变成未审核状态，是否确继续撤销操作？"
    )
    .then(() => {
      loading.value = true;
      return revokeBill(row.id);
    })
    .then(() => {
      proxy.$modal.msgSuccess("操作成功");
      getList();
    })
    .catch((err) => {
      loading.value = false;
    });
}

//开始/关闭自动对账
function handleAutoApproval(type, id) {
  if (type) {
    //开启
    openAutoApproval(id).then(() => {
      proxy.$modal.msgSuccess("开启成功！");
      getList();
    });
  } else {
    closeAutoApproval(id).then(() => {
      proxy.$modal.msgSuccess("关闭成功！");
      getList();
    });
  }
}

//下载对账结果
function downResult(id) {
  proxy.download(
    "caseManage/financial/armanage/downloadBillResults",
    { id: id },
    `tpl_对账单模板.xlsx`
  );
}

//打开自动对账配置
function handleConfig() {
  configDrawerRef.value.openDrawer();
}
</script>

<style scoped>
.button-right-container {
  display: flex;
  justify-content: flex-end;
  padding: 10px;
}
</style>
