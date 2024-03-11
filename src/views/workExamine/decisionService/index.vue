<template>
  <div class="app-container">
    <el-row class="mb10">
      <el-button type="primary" plain icon="Plus" @click="addStrategy()"
        >新增策略</el-button
      >
    </el-row>
    <el-table class="ml10" v-loading="loading" ref="multipleTableRef" :data="dataList">
      <el-table-column label="策略名称" align="center" key="policyName" prop="policyName">
        <template #default="scope">
          <router-link
            class="text-primary"
            :to="`/workExamine/policyName/${scope.row.id}`"
            >{{ scope.row.policyName }}</router-link
          >
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        align="center"
        key="status"
        prop="status"
        width="180"
        :formatter="statusFor"
      />
      <el-table-column
        label="类别"
        align="center"
        key="policyType"
        prop="policyType"
        :formatter="policyTypeFor"
      />
      <el-table-column label="创建人" align="center" key="createBy" prop="createBy" />
      <el-table-column
        label="创建时间"
        align="center"
        key="createTime"
        prop="createTime"
      />
      <el-table-column label="最后编辑人" align="center" key="updateBy" prop="updateBy" />
      <el-table-column
        label="编辑时间"
        align="center"
        key="updateTime"
        prop="updateTime"
      />
      <el-table-column
        label="模拟上线时间"
        align="center"
        key="analogUptime"
        prop="analogUptime"
      />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button type="primary"  link  @click="addStrategy(row)">编辑</el-button>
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
    <!-- 新增策略 -->
    <addStrategyVue ref="addStrategyVueRef" @setStrategy="setStrategy" />
  </div>
</template>

<script setup name="DecisionService">
import addStrategyVue from "./dialog/addStrategy.vue"
import { parseTime } from "@/utils/ruoyi"
//全局配置
const { proxy } = getCurrentInstance();
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
//表格数据
const dataList = ref([
  {
    id:1,
    policyName: "自动分案策略一",
    status: 0,
    policyType: 0,
    createBy: "小飞",
    createTime: "2024-02-03",
    updateBy: "小飞",
    updateTime: "2024-02-04",
    analogUptime:"2024-02-10"
  },
  {
    id:2,
    policyName: "自动分案策略二",
    status: 0,
    policyType: 0,
    createBy: "小飞",
    createTime: "2024-02-03",
    updateBy: "小飞",
    updateTime: "2024-02-04",
    analogUptime:"2024-02-10"
  },
  {
    id:3,
    policyName: "自动分案策略三",
    status: 0,
    policyType: 0,
    createBy: "小飞",
    createTime: "2024-02-03",
    updateBy: "小飞",
    updateTime: "2024-02-04",
    analogUptime:"2024-02-10"
  },
  {
    id:4,
    policyName: "减免审批策略",
    status: 0,
    policyType: 1,
    createBy: "小飞",
    createTime: "2024-02-03",
    updateBy: "小飞",
    updateTime: "2024-02-04",
    analogUptime:"2024-02-10",
  },
  {
    id:5,
    policyName: "减免规则策略",
    status: 0,
    policyType: 1,
    createBy: "小飞",
    createTime: "2024-02-03",
    updateBy: "小飞",
    updateTime: "2024-02-04",
    analogUptime:"2024-02-10",
  },
  {
    id:6,
    policyName: "冲减规则策略",
    status: 0,
    policyType: 1,
    createBy: "小飞",
    createTime: "2024-02-03",
    updateBy: "小飞",
    updateTime: "2024-02-04",
    analogUptime:"2024-02-10",
  },
  {
    id:7,
    policyName: "资产评估策略",
    status: 0,
    policyType: 1,
    createBy: "小飞",
    createTime: "2024-02-03",
    updateBy: "小飞",
    updateTime: "2024-02-04",
    analogUptime:"2024-02-10",
  },
]);
const loading = ref(false);
const total = ref(0);
//获取列表数据
function getList() {
  loading.value = true;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  dataRetrievalList(req)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .then(() => {
      loading.value = false;
    });
}
// getList();

//新增策略
function addStrategy(row) {
  if (row) {
    let req = JSON.parse(JSON.stringify(row));
    proxy.$refs["addStrategyVueRef"].opendialog(req);
  } else {
    proxy.$refs["addStrategyVueRef"].opendialog();
  }
}

//结清状态
function statusFor(row) {
  return ["启用", "禁用"][row.status];
}

//设置时间
function setTime(){

}

//设置数据
function setStrategy(data){
  if(data.id){
    dataList.value.forEach((item,index) => {
      if(item.id == data.id){
        item.policyName = data.policyName;
        item.status = data.status;
      }
    });
  }else{
    dataList.value.push({
      id:data.length + 1,
      policyName:data.policyName,
      status:data.status,
      policyType: 0,
      createBy: "小飞",
      createTime: parseTime(new Date().getTime(),`{y}-{m}-{d}`),
      analogUptime:"2024-02-10",
    })
  }
}

//类别设置
function policyTypeFor(row){
  return ['资产分案','审批流','减免规则','冲减规则','资产评估'][row.policyType];
}
</script>

<style></style>
