<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="外访时间" prop="outsideStart" align="center" />
    <el-table-column label="外访姓名" prop="clientName" align="center" />
    <el-table-column label="外访记录" prop="outsideContent" align="center" />
    <el-table-column label="照片" prop="photo" align="center" />
    <el-table-column label="录音" prop="soundRecording" align="center" />
    <el-table-column label="操作人" prop="registrant" align="center" />
    <el-table-column label="签到地址" prop="checkAddress" align="center" />
    <el-table-column label="签到时间" prop="checkDate" align="center" />
    <el-table-column label="签到照片" prop="checkPhoto" align="center">
      <template #default="{ row }">
        <el-image style="width: 20px; height: 20px" :src="row.checkPhoto" :previewSrcList="[row.checkPhoto]"
          :initial-index="1" fit="cover" hide-on-click-modal preview-teleported>
          <template #error>
            <span>--</span>
          </template>
        </el-image>
      </template>
    </el-table-column>
    <el-table-column label="外访结束时间" prop="outsideEnd" align="center" />
  </el-table>
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
    @pagination="getList" />
</template>

<script setup>
import { numFilter } from "@/utils/common";
import { getOutside } from "@/api/details/details.js";
const route = useRoute()
const props = defineProps({
  handlePreview: { type: Function, default: () => { } },
  handleDownload: { type: Function, default: () => { } },
});
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: route.params.caseId,
  },
});

const loading = ref(false);
const dataList = ref([])
const total = ref(0)
const { queryParams } = toRefs(data);
getList()
function getList() {
  loading.value = true;
  getOutside(queryParams.value).then((res) => {
    dataList.vlaue = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
</script>
