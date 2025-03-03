<template>
  <div>
    <el-form class="form-content mt20" :model="queryParams" ref="queryRef" :inline="true">
      <el-form-item label="导入时间" style="width: 308px">
        <el-date-picker v-model="queryParams.importTime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期" />
      </el-form-item>
      <el-form-item label="导入状态" prop="importStart">
        <el-select v-model="queryParams.importStart" placeholder="请输入或选择" clearable filterable multiple collapse-tags collapse-tags-tooltip 
          @focus="getstatesArr" style="width: 240px">
          <el-option v-for="item in statesArr" :key="item.code" :label="item.info" :value="item.code" />
        </el-select>
      </el-form-item>
      <el-form-item label="导入批次" prop="importBatchNum">
        <el-select v-model="queryParams.importBatchNum" placeholder="请输入或选择" clearable filterable multiple collapse-tags collapse-tags-tooltip
           @focus="getBatchNumList" style="width: 240px"> 
          <el-option v-for="item in batchNums" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row class="mb8">
      <el-col :span="1.5">
        <div class="hint-flex" style="height: 32px">
          <el-tooltip class="hint" effect="light" placement="bottom-start">
            <div>
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <el-icon class="info-tip-icon" :size="16"><warning-filled /></el-icon>
                <div>
                  <p>
                    以文件形式导入的数据，在导入后进行导入进度跟踪（对导入的大量数据系统需要一定时间处理，如有问题请联系官方客服）
                  </p>
                </div>
              </div>
            </template>
          </el-tooltip>
        </div>
      </el-col>
      <right-toolbar @queryTable="getList" :columns="columns" :types="[2, 3]"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="ID" prop="id" key="id" width="120" align="center" v-if="columns[0].visible" />
      <el-table-column label="导入文件名称" prop="importBatchNum" key="importBatchNum" align="center"
        v-if="columns[1].visible" />
      <el-table-column label="导入类型" prop="importTypeInfo" width="120" key="importTypeInfo" align="center"
        v-if="columns[2].visible" />
      <el-table-column label="产品类型【转让方】" prop="ownerName" key="ownerName" align="center" v-if="columns[3].visible">
        <template #default="{ row }">
          {{ `${row.productName}【${row.ownerName}】` }}
        </template>
      </el-table-column>
      <el-table-column label="成功数量" prop="successNumber" width="120" key="successNumber" align="center"
        v-if="columns[4].visible">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.successNumber || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="操作人" prop="operatorName" key="operatorName" align="center" v-if="columns[5].visible" />
      <el-table-column label="导入时间" prop="importTime" key="importTime" align="center" v-if="columns[6].visible" />
      <el-table-column label="导入状态" prop="importStartInfo" width="120" key="importStartInfo" align="center"
        v-if="columns[7].visible" />
      <el-table-column label="描述及原因" width="180px">
        <template #default="{ row }">
          <el-button type="primary" v-hasPermi="['assets:recordRecord:source']" link
            @click="downSourceFile(row.sourceFileUrl)">源文件下载</el-button>
          <el-button v-if="row.importStart == 2 || row.importStart == 3" type="primary" link
            v-hasPermi="['assets:recordRecord:fail']" @click="downFailFile(row.failFileUrl)">失败下载</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>

</template>

<script setup>
import { getImportState, selectCallFileLog } from "@/api/assets/importLog";
import { getBatchNums } from "@/api/assets/casemanage";
const route = useRoute();
const { proxy } = getCurrentInstance();
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
})
const total = ref(0)
const loading = ref(false)
const dataList = ref([])
const batchNums = ref([])
const statesArr = ref([])
const columns = ref([
  { key: 0, label: `ID`, visible: true },
  { key: 1, label: `导入文件名称`, visible: true },
  { key: 2, label: `导入类型`, visible: true },
  { key: 3, label: `产品类型【转让方】`, visible: true },
  { key: 4, label: `成功数量`, visible: true },
  { key: 5, label: `操作人`, visible: true },
  { key: 6, label: `导入时间`, visible: true },
  { key: 7, label: `导入状态`, visible: true },
],)

//获取列表
function getList() {
  loading.value = true;
  const reqForm = proxy.addFieldsRange(queryParams.value, ["importTime"])
  if(reqForm.importStart){
      reqForm.importStart=String(reqForm.importStart)
  }
  if(reqForm.importBatchNum){
      reqForm.importBatchNum=String(reqForm.importBatchNum)
  }
  selectCallFileLog(reqForm).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => loading.value = false);
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}
//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
  };
  getList();
}
//下载源文件
function downSourceFile(url) {
  if (!url || url == "") {
    proxy.$modal.msgWarning("源文件不存在，请联系管理员～");
    return false;
  }
  const urlList = JSON.parse(url)
  urlList.forEach(item => window.open(item));

}

//下载失败文件
function downFailFile(url) {
  if (!url || url == "") {
    proxy.$modal.msgWarning("失败文件不存在，请联系管理员～");
    return false;
  }
  const urlList = JSON.parse(url)
  urlList.forEach(item => window.open(item));
}

//获取状态下拉
function getstatesArr() {
  getImportState().then((res) => {
    statesArr.value = res.data;
  });
}

//获取批次下拉
function getBatchNumList() {
  getBatchNums().then((res) => {
    batchNums.value = res.data;
  });
}

onBeforeMount(() => {
  queryParams.value.importBatchNum = route.query.batch || undefined;
  getList();
});
</script>

<style scoped></style>
