<template>
    <div class="app-container">
      <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
        <el-form-item label="" prop="month">
          <el-date-picker
            v-model="queryParams.month"
            type="month"
            clearable
            placeholder="年月"
            format="YYYY-MM"
            value-format="YYYY-MM"
            style="width: 280px"
          />
        </el-form-item>
      </el-form>
      <div class="text-center">
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
          >查询</el-button
        >
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </div>
      <div class="mb20 button-row">
        <div>
          <span class="red-text">最近更新时间:</span>
          <el-button
            type="primary"
            :loading="loading"
            plain
            @click="handleUpdate()"
            >更新数据</el-button
          >
        </div>
      </div>
      <el-table
        v-loading="loading"
        :data="dataList"
        ref="multipleTableRef"
        max-height="60vh"
      >
        <el-table-column
          label="月份"
          prop="batchNo"
          width="150px" 
          align="center"
          v-if="columns[0].visible"
        />
        <el-table-column
          label="本月回款金额（元）"
          prop="packageName"
          align="center"
          width="180px" 
          :formatter="(row) => numFilter(row.repaymentTarget)"
          v-if="columns[1].visible"
        />
        <el-table-column
          label="状态"
          prop="targetMonth"
          align="center"
          width="180px" 
          v-if="columns[2].visible"
        />
        <el-table-column
          label="累计优先本金回收（万）【占比】"
          prop="repaymentTarget"
          align="center"
          width="220px" 
          v-if="columns[3].visible"
        />
        <el-table-column
          label="累计夹层本金回收【占比】"
          prop="repaymentTarget"
          align="center"
          width="180px" 
          v-if="columns[4].visible"
        />
  
        <el-table-column
          label="累计劣后本金回收【占比】"
          prop="updater"
          align="center"
          width="180px" 
          :formatter="(row) => numFilter(row.repaymentTarget)"
          v-if="columns[5].visible"
        />
        <el-table-column
          label="分配资方（类别）"
          prop="repaymentTarget"
          width="180px" 
          align="center"
          v-if="columns[6].visible"
        >
        </el-table-column>
        <el-table-column
          label="预计回款分配（元）"
          prop="updater"
          width="180px" 
          align="center"
          :formatter="(row) => numFilter(row.repaymentTarget)"
          v-if="columns[7].visible"
        />
        <el-table-column
          label="调账金额（元）"
          prop="repaymentTarget"
          align="center"
          width="180px" 
          v-if="columns[8].visible"
        >
          <template #default="{ row }">
            <el-button type="text">{{
              numFilter(row.repaymentTarget)
            }}</el-button>
          </template>
        </el-table-column>
  
        <el-table-column label="操作" prop="" align="center" width="180px" fixed="right">
          <template #default="{ row }">
            <el-button
              type="text"
              @click="handleUpdate(row)"
              >发送</el-button
            >
            <el-button
              type="text"
              @click="handleEdit(row)"
              >修改</el-button
            >
            <el-button
              type="text"
              @click="handleUpdate(row)"
              >修改记录</el-button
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
      <EditDrawer ref="editDrawerRef" @success="getList" />
      <!-- <addInvestmentDrawer ref="addInvestmentDrawerRef" @refresh="getList" /> -->
    </div>
  </template>
  
  <script setup name="InvestmentCost">
  import { checkPermi } from "@/utils/permission";
  import { getInvestmentCostListApi } from "@/api/investorMgmt/investmentCost.js";
  import { getBatchNums } from "@/api/assets/casemanage";
  // import addInvestmentDrawer from "./drawer/addInvestmentDrawer.vue";
  import { getManageAndBatchApi } from "@/api/options";
  import { assetOwnerList, getDictProductType } from "@/api/assets/assetside";
  import { formatParamsArray, parseTime } from "@/utils/ruoyi";
  import EditDrawer from "./dialog/edit.vue";
  const { proxy } = getCurrentInstance();
  const router = useRouter();
  const loading = ref(false);
  const editDrawerRef = ref();
  
  //查询参数
  const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
  });
  
  const backOptions = ref([]);
  // 选中的数据
  const asstesList = ref([]);
  const produceOptions = ref([]); // 是否可以选
  const batchsOptions = ref([]);
  //列表参数
  const dataList = ref([]);
  const total = ref(0);
  const columns = ref([
    { key: 0, label: "月份", visible: true },
    { key: 1, label: "本月回款金额（元）", visible: true },
    { key: 2, label: "状态", visible: true },
    { key: 3, label: "累计优先本金回收（万）【占比】", visible: true },
    { key: 4, label: "累计夹层本金回收【占比】", visible: true },
    { key: 5, label: "累计劣后本金回收【占比】", visible: true },
    { key: 6, label: "分配资方（类别）", visible: true },
    { key: 7, label: "预计回款分配（元）", visible: true },
    { key: 8, label: "调账金额（元）", visible: true },
  ]);
  
  //获取列表
  function getList() {
  
    loading.value = true;
    // 处理其他数组参数
    const reqForm = formatParamsArray(queryParams.value, []);

    if (queryParams.value.month && typeof queryParams.value.month === "string") {
      reqForm.startMonth = queryParams.value.month;
      reqForm.endMonth = queryParams.value.month;
    }
    delete reqForm.month;
  
    getInvestmentCostListApi(reqForm)
      .then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
      })
      .finally(() => (loading.value = false));
  }
  getList();
  
  // 打开新增/编辑抽屉
  function handleUpdate(row) {
    proxy.$refs["addInvestmentDrawerRef"].openDrawer(row ? { row } : null);
  }

  function handleEdit(row) {
    editDrawerRef.value?.openDrawer({ row });
  }
  
  //查询操作
  function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
  }
  
  //重置操作
  function resetQuery() {
    proxy.$refs["queryRef"].resetFields();
    queryParams.value = {
      pageNum: 1,
      pageSize: 10,
    };
    getList();
  }
  
  //获取转让方列表
  function getAssetOwnerListFun() {
    assetOwnerList().then((res) => {
      asstesList.value = res.data;
    });
  }
  getAssetOwnerListFun();
  
  //获取资产包
  function getPackList() {
    getManageAndBatchApi().then((res) => {
      backOptions.value = res.data;
    });
  }
  getPackList();
  
  </script>
  <style lang="scss" scoped>
  .el-cascader {
    :deep(.el-cascader__tags) {
      left: -3px;
    }
  }
  
  .red-text {
    color: red;
    margin-right: 13px;
  }
  
  .button-row{
  display: flex;
  justify-content: flex-end;
  }
  </style>
  