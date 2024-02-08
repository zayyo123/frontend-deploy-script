<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="100px">
      <el-form-item label="操作时间：" prop="createTimes">
        <el-date-picker
          v-model="queryParams.createTimes"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="yyyy-MM-dd"
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        <el-button type="primary" @click="antiShake(handleQuery)"> 搜索 </el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="dataList">
      <el-table-column
        label="操作时间"
        prop="createTime"
        key="createTime"
        align="center"
      />
      <el-table-column label="操作人" prop="createBy" key="createBy" align="center" />
      <el-table-column label="日期" prop="settlementDate" key="settlementDate" align="center">
        <template #header>
          <div class="voucher-record-date">
            <span>日期</span>
            <el-popover
              ref="popover"
              placement="right"
              :width="200"
              trigger="click"
              content="该日期为结算某月佣金的日期；"
            >
              <template #reference>
                <el-icon color="#999" :size="16"><QuestionFilled /></el-icon>
              </template>
            </el-popover>
          </div>
        </template>
        <template #default="scope">
          {{ scope.row.settlementDate }}
        </template>
      </el-table-column>
      <el-table-column
        label="结佣机构明细"
        prop="allocationTeam"
        key="allocationTeam"
        align="center"
      >
        <template #default="scope">
          <el-popover
            placement="bottom"
            :width="400"
            :ref="`popover-${scope.$index}`"
            title="结佣机构明细"
            trigger="hover"
          >
            <template #reference>
              <el-button type="primary" link> 明细 </el-button>
            </template>
            <span>{{
              scope.row.teamDetailed && scope.row.teamDetailed?.length > 0 ? scope.row.teamDetailed : `--`
            }}</span>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        label="凭证"
        prop="caseTotalMoney"
        key="caseTotalMoney"
        align="center"
      >
        <template #default="{ row }">
          <el-button  type="primary" v-if="checkPermi(['finance:voucherCenter:check'])" link @click="queryRord(row.fileUrl)">查看</el-button>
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
</template>

<script setup>
import {
  selectVoucherRecord
} from "@/api/finance/settlementCenter";
import { checkPermi } from "@/utils/permission";

const router = useRouter();
const { proxy } = getCurrentInstance();

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    createTimes: undefined,
  },
});
const total = ref(0);
const rangFields = ["createTimes"]; //范围字段
const { queryParams } = toRefs(data);

const loading = ref(false);
const dataList = ref([]);

//获取产品列表
function getList() {
  loading.value = true;
  selectVoucherRecord(proxy.addFieldsRange(queryParams.value, rangFields))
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

// 查看操作记录
function queryRord(fileUrl) {
  window.open(fileUrl)
}

//下载导入模板
function downTplFile(row) {
  proxy.download(
    "caseManage/asset/product/downloadTemplate",
    { id: row.id },
    `tpl_${row.name}.xlsx`
  );
}

function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    createTimes: [],
  };
  getList();
}
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

</script>

<style lang="scss" scoped>
.home-style {
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
}
.custom-tree-node {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  :deep(.el-button + .el-button) {
    margin-left: 4px;
  }
}
.el-tree-node__label {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.payment-period {
  input {
    width: 120px !important;
  }
}
.voucher-record-date {
  display: flex;
  align-items: center;
  justify-content: center;
  span {
    margin-right: 2px;
  }
}
.explain {
  display: flex;
  color: #aa1628;
  .explain-left {
    width: 160px;
    text-align: right;
  }
}
</style>
