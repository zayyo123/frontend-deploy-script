<template>
  <!-- 导入机构目标 -->
  <div>
    <el-form class="form-content mt20" :model="queryParams" ref="queryRef" :inline="true">
      <el-form-item label="开始日期">
        <el-date-picker v-model="queryParams.startDate" value-format="YYYY-MM-DD" type="date" placeholder="开始日期"
          style="width: 200px" />
      </el-form-item>
      <el-form-item label="课程主题">
        <el-input v-model="queryParams.courseTheme" placeholder="请输入课程主题" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="文件名称">
        <el-input v-model="queryParams.fileName" placeholder="请输入文件名称" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="课程入口">
        <el-select v-model="queryParams.courseEntry" placeholder="请输入或选择合全" clearable style="width: 200px">
          <el-option label="选项1" value="1" />
          <el-option label="选项2" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row class="mb8" :gutter="10">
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
      <el-col :span="1.5">
        <el-button type="primary" icon="Plus" @click="handleAdd">导入</el-button>
      </el-col>
      <right-toolbar @queryTable="getList" :columns="columns" :types="[2, 3]"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="dataList">
      <el-table-column type="index" label="ID" width="60" align="center" />
      <el-table-column label="导入文件名称" prop="fileName" key="fileName" align="center" v-if="columns[0].visible"
        show-overflow-tooltip />
      <el-table-column label="导入类型" prop="importType" key="importType" align="center" v-if="columns[1].visible" />
      <el-table-column label="成功数量" prop="successCount" key="successCount" align="center" v-if="columns[2].visible" />
      <el-table-column label="操作人" prop="operatorName" key="operatorName" align="center" v-if="columns[3].visible" />
      <el-table-column label="导入时间" prop="importTime" key="importTime" align="center" v-if="columns[4].visible" />
      <el-table-column label="导入状态" prop="importStatus" key="importStatus" align="center" v-if="columns[5].visible" />
      <el-table-column label="描述及原因" align="center">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleDownload(row)">源文件下载</el-button>
          <el-button type="primary" link @click="handleFailDownload(row)">失败下载</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>

</template>

<script setup>
// TODO: 补充导入相关的API接口
// import { getImportList } from "@/api/assets/importLog";

const route = useRoute();
const { proxy } = getCurrentInstance();
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  startDate: undefined,
  courseTheme: undefined,
  fileName: undefined,
  courseEntry: undefined,
})
const total = ref(0)
const loading = ref(false)
const dataList = ref([])
const columns = ref([
  { "key": 0, "label": "导入文件名称", "visible": true },
  { "key": 1, "label": "导入定义", "visible": true },
  { "key": 2, "label": "成功数量", "visible": true },
  { "key": 3, "label": "操作人", "visible": true },
  { "key": 4, "label": "导入时间", "visible": true },
  { "key": 5, "label": "导入状态", "visible": true },
])

//获取列表
function getList() {
  loading.value = true;
  // TODO: 调用实际的API接口
  // const reqForm = { ...queryParams.value }
  // getImportList(reqForm).then((res) => {
  //   dataList.value = res.rows;
  //   total.value = res.total;
  // }).finally(() => loading.value = false);

  // 临时模拟数据
  setTimeout(() => {
    dataList.value = [
      {
        fileName: '2025年2月机构目标.xlsx',
        importDefinition: '机构目标',
        successCount: 1,
        operatorName: '张三',
        importTime: '2025-01-26 18:56:08',
        importStatus: '导入成功'
      },
      {
        fileName: '2025年3月机构目标.xlsx',
        importDefinition: '机构目标',
        successCount: 1,
        operatorName: '张三',
        importTime: '2025-02-26 18:56:08',
        importStatus: '导入失败'
      }
    ];
    total.value = 2;
    loading.value = false;
  }, 500);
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
    startDate: undefined,
    courseTheme: undefined,
    fileName: undefined,
    courseEntry: undefined,
  };
  getList();
}

//导入
function handleAdd() {
  // TODO: 实现导入功能
  proxy.$modal.msgWarning("导入功能待实现");
}

//下载源文件
function handleDownload(row) {
  // TODO: 实现下载功能
  proxy.$modal.msgWarning("下载功能待实现");
}

//下载失败文件
function handleFailDownload(row) {
  // TODO: 实现失败文件下载功能
  proxy.$modal.msgWarning("失败文件下载功能待实现");
}

onBeforeMount(() => {
  getList();
});
</script>

<style scoped></style>
