<template>
  <div class="app-container">
    <el-tabs v-model="activeTab" class="demo-tabs" @tab-change="tabChange()">
      <el-tab-pane v-for="(item, index) in exportTypeTab" :key="index" :label="item.info" :name="item.info" />
    </el-tabs>
    <div v-if="activeTab">
      <el-form :model="queryParams" ref="queryRef" inline label-width="82px">
        <el-form-item label="导出时间" style="width: 320px">
          <el-date-picker v-model="queryParams.createTime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
            start-placeholder="开始日期" end-placeholder="结束日期" :disabled-date="disabledDate" />
        </el-form-item>
        <el-form-item label="文件名称" prop="fileName">
          <el-input v-model="queryParams.fileName" placeholder="请输入文件名称" clearable style="width: 240px"
            @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="导出类型" prop="exportType">
          <el-select v-if="isMultiple" v-model="queryParams.exportType" multiple placeholder="请选择类型" clearable filterable
            :reserve-keyword="false" style="width: 240px">
            <el-option v-for="(item, index) in exportTypeOption" :key="index" :label="item.code" :value="item.info" />
          </el-select>
          <el-select v-else v-model="queryParams.exportType" placeholder="请选择类型" clearable filterable
            :reserve-keyword="false" style="width: 240px">
            <el-option v-for="(item, index) in exportTypeOption" :key="index" :label="item.code" :value="item.info" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
          <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" class="mt20">
        <el-table-column label="导出时间" align="center" key="createTime" prop="createTime" show-overflow-tooltip />
        <el-table-column label="导出类型" align="center" key="exportType" prop="exportType" />
        <el-table-column label="文件名称" align="center" key="fileName" prop="fileName" />
        <el-table-column label="操作人" align="center" key="createBy" prop="createBy" :width="150" />
        <el-table-column label="处理状态" align="center" key="exportStart" prop="exportStart" :formatter="exportStartFor"
          show-overflow-tooltip />
        <el-table-column label="操作" fixed="right">
          <template #default="{ row }">
            <div v-if="signPermi">
              <template v-if="row.exportStart == 1 && checkPermi([`${signPermi}:downLoad`])">
                <el-button v-if="!row.isDownloading"  type="primary" link @click="downloadExport(row)">下载</el-button>
                <el-button v-else  type="primary" disabled link>下载中</el-button>
                <el-button type="primary" link v-if="row.exportStart == 1 && checkPermi([`${signPermi}:downLoadLog`]) && activeTab === '结算文件导出'" @click="handleDownloadRecord(row)">下载记录</el-button>
              </template>

              <el-popover placement="top" v-else-if="row.exportStart == 2 && checkPermi([`${signPermi}:fail`])"
                :width="550" trigger="click">
                <template #reference>
                  <el-button type="primary" link>失败原因</el-button>
                </template>
                <div>
                  <span>失败原因 : {{ row.failMsg || `--` }}</span>
                </div>
              </el-popover>
              <span v-else>--</span>
            </div>
            <span v-else>--</span>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>

    <!-- 下载记录抽屉 -->
    <DownloadRecordDrawer ref="downloadRecordRef" />
  </div>
</template>

<script setup name="ExportLogSys">
import request from '@/utils/request'
import { checkPermi } from "@/utils/permission";
import { getNoteList, addDownloadRecord } from "@/api/system/exportLog";
import DownloadRecordDrawer from "./drawer/downloadRecordDrawer.vue";

const activeTab = ref('短信记录导出');
//全局配置
const { proxy } = getCurrentInstance();

// 下载记录抽屉引用
const downloadRecordRef = ref(null);
//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    createTime: [],
    fileName: undefined,
    exportType: undefined,
    exportClass: undefined
  },
});
const { queryParams } = toRefs(data);
const rangfiles = ["createTime"];
//表格参数
const dataList = ref([]);
const loading = ref(false);
const total = ref(0)

// 多选字段
const multipleField = ['exportType']

const exportTypeList = ref([
  {
    code: 'system:exportLog:note', info: '短信记录导出', children: [
      { code: '资产端', info: '资产端' },
      { code: '催收端', info: '催收端' },
    ]
  },
  {
    code: 'system:exportLog:case', info: '案件导出', children: [
      { code: '现案件下载', info: '现案件下载' },
      { code: '案源下载', info: '案源下载' },
      { code: '导出案件（需选择案件）', info: '导出案件（需选择案件）' },
      { code: '导出案件（按批次）', info: '导出案件（按批次）' },
      { code: '台账导出', info: '台账导出' },
    ]
  },
  {
    code: 'system:exportLog:reminder', info: '催记导出', children: [
      { code: '导出催记（需选择案件）', info: '导出催记（需选择案件）' },
      { code: '导出催记（按批次）', info: '导出催记（按批次）' },
    ]
  },
  {
    code: 'system:exportLog:divisionHistory', info: '分案历史导出', children: [
      { code: '分案历史', info: '分案历史' },
      { code: '导出分案历史', info: '导出分案历史' },
    ]
  },
  {
    code: 'system:exportLog:paymentRecord', info: '回款记录导出', children: [
      { code: '导出回款记录', info: '导出回款记录' },
    ]
  },
  {
    code: 'system:exportLog:sendLetter', info: '批量下载发函', children: [
      { code: '批量下载函件', info: '批量下载函件' },
      { code: '导出发函数据', info: '导出发函数据' },
    ]
  },
  {
    code: 'system:exportLog:pre', info: '预分案处理导出', children: [
      { code: '预分案结果下载', info: '预分案结果下载' },
      { code: '导出预分案案件明细', info: '导出预分案案件明细' },
      { code: '预分案池导出', info: '预分案池导出' },
      { code: '导出预分案任务', info: '导出预分案任务' },
      { code: '预分案明细下载', info: '预分案明细下载' },
    ]
  },
  {
    code: 'system:exportLog:settlement', info: '结算文件导出'
  },
  {
    code: 'system:exportLog:pushAndRecall', info: '第三方案件导出', children: [
      { code: '导出第三方案件（需选择案件）', info: '导出第三方案件（需选择案件）' },
    ]
  },
])
//获取列表
function getList() {
  loading.value = true;
  queryParams.value.exportClass = activeTab.value
  const reqForm = proxy.addFieldsRange(queryParams.value, rangfiles)
  console.log(proxy.formatMultipleField(reqForm, multipleField))
  getNoteList(proxy.formatMultipleField(reqForm, multipleField)).then((res) => {
    loading.value = false;
    dataList.value = res.rows.map(item => ({ ...item, isDownloading: false }));
    total.value = res.total;
  }).finally(() => {
    loading.value = false;
  });
}
provide("getList", Function, true);
getList();

function tabChange() {
  queryParams.value.pageNum = 1;
  queryParams.value.exportType = undefined
  getList()
}

//下载导出
function downloadExport(row) {
  if (activeTab.value === '结算文件导出') {
    addDownloadRecord({id: row.id})
  }
  row.isDownloading = true; // 设置为下载中状态
  fetch(row.fileUrl, {
    method: "get",
    mode: "cors",
  })
    .then((response) => response.blob())
    .then((res) => {
      // 根据当前标签页判断文件类型
      const isZipFile = activeTab.value === '批量下载发函';
      const fileExtension = isZipFile ? 'zip' : 'xlsx';
      const contentType = isZipFile ? 'application/zip' : 'application/vnd.ms-excel';
      
      // 生成文件名
      let fileName = row.fileName;
      if (isZipFile && row.createTime) {
        // 格式化时间为 yyyyMMddHHmmss
        const timeStr = row.createTime.replace(/[-:\s]/g, '');
        fileName = `${timeStr}_批量下载函件`;
      }
      
      const downloadUrl = window.URL.createObjectURL(
        //new Blob() 对后端返回文件流类型处理
        new Blob([res], {
          type: contentType,
        })
      );
      //word文档为msword,pdf文档为pdf
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", `${fileName}.${fileExtension}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      row.isDownloading = false; // 恢复原始状态
    })
    .catch((error) => {
      window.open(row.fileUrl);
      row.isDownloading = false; // 恢复原始状态
    });
}

//查询数据
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    createTime: [],
    fileName: undefined,
    exportType: undefined,
    exportClass: undefined
  };
  getList();
}

//发送状态
function exportStartFor(row) {
  return ['处理中', "成功", "失败"][row.exportStart]
}
// 获取导出类型下拉
const exportTypeOption = computed(() => {
  return exportTypeList?.value?.find(item => item.info == activeTab?.value)?.children || []
})

const exportTypeTab = computed(() => exportTypeList.value.filter(item => checkPermi([item.code])))

// 是否多选
const isMultiple = computed(() => ['催记导出', '案件导出', '批量下载发函'].includes(activeTab?.value))

// 禁用当前日期之后的日期
function disabledDate(time) { return time.getTime() >= Date.now() }

// 校验权限
function checkPer() {
  const tabs = exportTypeList.value.filter(item => checkPermi([item.code]))
  activeTab.value = tabs.length == 0 ? undefined : tabs[0].info
}

// 单个操作权限设置
const signPermi = computed(() => activeTab.value ? exportTypeList.value.find(item => item.info == activeTab.value)?.code : '')

// 打开下载记录抽屉
function handleDownloadRecord(row) {
  downloadRecordRef.value?.open(row.id);
}

checkPer()
</script>

<style></style>
