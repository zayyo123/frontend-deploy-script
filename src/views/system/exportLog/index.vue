<template>
  <div class="app-container">
    <el-tabs v-model="activeTab" class="demo-tabs" @tab-change="tabChange()">
      <el-tab-pane
        v-for="(item, index) in exportClassList"
        :key="index"
        :label="item.info"
        :name="item.code"
      >
      </el-tab-pane>
    </el-tabs>
    <div>
      <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="82px">
        <el-form-item label="导出时间" style="width: 320px">
          <el-date-picker
            v-model="queryParams.createTime"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :disabled-date="(time) => {return time.getTime() >= Date.now()}"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="文件名称" prop="fileName">
          <el-input
            v-model="queryParams.fileName"
            placeholder="请输入文件名称"
            clearable
            style="width: 240px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="导出类型" prop="exportType">
          <el-select
            v-model="queryParams.exportType"
            placeholder="请选择类型"
            clearable
            filterable
            :reserve-keyword="false"
            style="width: 240px"
          >
            <el-option label="资产端" value="资产端" />
            <el-option label="催收端" value="催收端" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
            >搜索</el-button
          >
          <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" class="mt20">
        <el-table-column
          label="导出时间"
          align="center"
          key="createTime"
          prop="createTime"
          :show-overflow-tooltip="true"
        />
        <el-table-column
          label="导出类型"
          align="center"
          key="exportType"
          prop="exportType"
        />
        <el-table-column label="文件名称" align="center" key="fileName" prop="fileName" />
        <el-table-column
          label="操作人"
          align="center"
          key="createBy"
          prop="createBy"
          :width="150"
        />
        <el-table-column
          label="处理状态"
          align="center"
          key="exportStart"
          prop="exportStart"
          :formatter="exportStartFor"
          :show-overflow-tooltip="true"
        />
        <el-table-column label="操作" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.exportStart == 1 && checkPermi([`system:exportLog:downLoad`])"
              type="primary"
              link
              @click="downloadExport(row)"
              >下载</el-button
            >
            <el-popover placement="top" v-else-if="row.exportStart == 2 && checkPermi([`system:exportLog:fail`])" :width="550"  trigger="click">
              <template #reference>
                <el-button
                  type="primary"
                  link
                  >失败原因</el-button
                >
              </template>
              <div>
                <span>失败原因 : {{ row.failMsg || `--` }}</span>
              </div>
            </el-popover>
            <span v-else>--</span>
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
    </div>
  </div>
</template>

<script setup name="ExportLogSys">
import { checkPermi } from "@/utils/permission";
import { getExportClass,getNoteList } from "@/api/system/exportLog";
const activeTab = ref(undefined);
//全局配置
const { proxy } = getCurrentInstance();
const exportClassList = ref([]);
//查询参数
const statusList = ref([]);
//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    createTime: [],
    fileName: undefined,
    exportType: undefined,
    exportClass:undefined
  },
});
const { queryParams } = toRefs(data);
const rangfiles = ["createTime"];
//表格参数
const dataList = ref([]);
const loading = ref(false);
const total = ref(0)

//查询类型
function getExportClassList() {
  getExportClass().then((res) => {
    exportClassList.value = res.data;
    activeTab.value = res.data?.[0]?.info;
  });
}
getExportClassList();

//获取列表
function getList() {
  loading.value = false;
  queryParams.value.exportClass = activeTab.value?activeTab.value:exportClassList.value[0]?.code;
  getNoteList(proxy.addFieldsRange(queryParams.value, rangfiles))
    .then((res) => {
      loading.value = false;
      dataList.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();


function tabChange(){
  queryParams.value.pageNum = 1;
  getList()
}

//下载导出
function downloadExport(row){
  fetch(row.fileUrl, {
    method: "get",
    mode: "cors",
  })
    .then((response) => response.blob())
    .then((res) => {
      const downloadUrl = window.URL.createObjectURL(
        //new Blob() 对后端返回文件流类型处理
        new Blob([res], {
          type:"application/vnd.ms-excel",
        })
      );
      //word文档为msword,pdf文档为pdf
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", `${row.fileName}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    })
    .catch((error) => {
      window.open(row.fileUrl);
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
    exportClass:undefined
  };
  getList();
}

//发送状态
function exportStartFor(row) {
  return ['处理中', "成功", "失败"][row.exportStart]
}
</script>

<style></style>
