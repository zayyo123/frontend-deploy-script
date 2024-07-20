<template>
  <div>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="记录时间" prop="createTime" key="createTime" align="center" />
      <el-table-column label="收费类型" prop="costType" key="costType" align="center" />
      <el-table-column label="收费金额" prop="costAmt" key="costAmt" align="center" />
      <el-table-column label="收费日期" prop="costDate" key="costDate" align="center" />
      <el-table-column label="付款方式" prop="payMethod" key="payMethod" align="center" />
      <el-table-column label="收费对象" prop="feeRecipient" key="feeRecipient" align="center" />
      <el-table-column label="入账单位" prop="accountUnit" key="accountUnit" align="center" />
      <el-table-column label="收费回执" prop="receiptUrl" align="center" width="170px">
        <template #default="{ row }">
          <div>
            <el-button type="text" v-if="row.receiptFileName" @click="handlePreviewImg(row)">预览</el-button>
            <el-button type="text" v-if="row.receiptFileName"
              @click="handleDownload(row.receiptUrl, row.receiptFileName)">下载</el-button>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remark" key="remark" align="center" />
      <!-- <el-table-column fixed="right" width="160" label="操作">
        <template #default="scope">
          <el-button type="text" @click="editCharge(scope.row)"> 修改 </el-button>
          <el-button type="text" @click="delCharge(scope.row)"> 删除 </el-button>
        </template>
      </el-table-column> -->
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
    <div class="preivew-box">
      <el-image v-show="previewSrc" ref="previewImgRef" fit="cover" hide-on-click-modal initial-index="1" teleported
        :preview-teleported="true" :src="previewSrc" @close="cancelPreivewImg" :preview-src-list="previewSrcList" />
    </div>
  </div>
</template>

<script setup>
import { caseCostRecordList } from "@/api/details/details.js";
const { proxy } = getCurrentInstance();
const route = useRoute();
const emits = defineEmits(["getList"]);
const props = defineProps({
  dataList: {
    type: Array,
    default: [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  columns: {
    type: Array,
    default: [],
  },
  editCharge: { type: Function },
  handleDownload: { type: Function },
});
const previewSrcList = ref([]);
const previewSrc = ref(undefined);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    registerType: 3,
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
  const reqFrom = JSON.parse(JSON.stringify(queryParams.value))
  reqFrom.webSide = props.webSide
  caseCostRecordList(reqFrom).then((res) => {
    dataList.vlaue = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
//删除
function delCharge(row) {
  // let req = { id: row.id };
  // proxy.$modal
  //   .confirm(`批量删除选中的信息？是否继续？`)
  //   .then(() => {
  //     delCost(req)
  //       .then((res) => {
  //         proxy.$modal.msgSuccess("操作成功！");
  //         emits("getList");
  //       })
  //       .catch(() => {
  //         emits("getList");
  //       });
  //   })
  //   .catch(() => {
  //     emits("getList");
  //   });
}

// 关闭预览图片
function cancelPreivewImg() {
  previewSrcList.value = [];
  previewSrc.value = undefined;
}

// 预览图片
function handlePreviewImg(row) {
  previewSrcList.value = [row.receiptUrl];
  previewSrc.value = row.receiptUrl;
  nextTick(() => {
    proxy.$refs["previewImgRef"]?.clickHandler();
  });
}
</script>

<style lang="scss" scoped>
.addcharge-button {
  width: 100%;
  padding-right: 30px;
  text-align: right;
}

.perivew-img {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.preivew-box {
  width: 1px;
  height: 1px;

  img {
    width: 100%;
    height: 100%;
  }
}
</style>
