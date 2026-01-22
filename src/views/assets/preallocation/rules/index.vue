<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="96px"
    >
      <el-form-item label="规则名称" prop="ruleName">
        <el-input
          v-model="queryParams.ruleName"
          clearable
          @keyup.enter="handleQuery"
          placeholder="请输入"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="规则类型" prop="operationType">
        <el-select
          v-model="queryParams.operationType"
          clearable
          @keyup.enter="handleQuery"
          placeholder="请选择"
          style="width: 240px"
        >
          <el-option
            v-for="item in ruleTypeList"
            :key="item.label"
            :value="item.label"
            :label="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="规则状态" prop="isEnable">
        <el-select
          v-model="queryParams.isEnable"
          clearable
          @keyup.enter="handleQuery"
          placeholder="请选择"
          style="width: 240px"
        >
          <el-option
            v-for="item in ruleStateList"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center mb20">
      <el-button type="primary" icon="Search" @click="handleQuery"
        >查询</el-button
      >
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>
    
    <el-row class="mb10" :gutter="10">
      <el-button type="primary" plain @click="addRule" v-hasPermi="['preallocation:rule:addRule']">创建规则</el-button>
      <right-toolbar
      v-model:showSearch="showSearch"
      :columns="columns"
      @queryTable="getList"
    ></right-toolbar>
    </el-row>
    
    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
      <el-table-column
        label="序号"
        align="center"
        :width="80"
        v-if="columns[0].visible"
      >
        <template #default="scope">
          <span>{{
            Number(
              (queryParams.pageNum - 1) * queryParams.pageSize +
                scope.$index +
                1
            )
          }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="规则名称"
        align="center"
        key="ruleName"
        prop="ruleName"
        :min-width="180"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="规则类型"
        align="center"
        key="operationType"
        prop="operationType"
        :width="120"
        v-if="columns[2].visible"
      >
        <!-- <template #default="{ row }">
          <span>{{ row.ruleType == 1 ? "人工操作" : "系统操作" }}</span>
        </template> -->
      </el-table-column>
      <el-table-column
        label="案件剔除条件设置"
        align="center"
        key="conditions"
        prop="conditions"
        :min-width="180"
        v-if="columns[3].visible"
      >
      <template #default="{ row }">
          <div>
            资产分配状态：{{ row.assetAllocationStatus }}
          </div>
          <div>
            案件状态：{{ row.caseStatus }}
          </div>
          <div>
            还款状态：{{ row.repaymentStatus }}
          </div>
          <div>
            留案审核状态：{{ row.retainReviewStatus }}
          </div>
          <div>
            回款审核状态：{{ row.repaymentReviewStatus }}
          </div>
      </template>
    </el-table-column>
      <el-table-column
        label="状态"
        align="center"
        key="status"
        prop="isEnable"
        :width="120"
        v-if="columns[4].visible"
      >
        <template #default="{ row }">
          <el-switch
            class="myswitch"
            v-model="row.isEnable"
            inline-prompt
            :active-value="'1'"
            :inactive-value="'0'"
            active-text="开"
            inactive-text="关"
            @change="stateChange(row)"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="创建人"
        align="center"
        key="createUser"
        prop="createUser"
        :min-width="180"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="创建时间"
        align="center"
        key="createTime"
        prop="createTime"
        :min-width="180"
        v-if="columns[6].visible"
      />
      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row, $index }">
          <el-button type="primary" link @click="editRule(row)"
            >编辑规则</el-button
          >
          <el-button
            type="primary"
            link
            @click="removeRule(row)"
            v-if="$index > 1"
            >删除</el-button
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
    <!-- 新增决策规则 -->
    <addCaseRules ref="addCaseRulesRef" @getList="getList" />
  </div>
</template>
<script setup>
import addCaseRules from "./dialog/addCaseRules.vue";
import { openOrCloseRule, deleteRule ,queryRuleList} from "@/api/assets/casemanage.js";
const { proxy } = getCurrentInstance();
const ruleTypeList = [
  { label: "人工操作" },
  { label: "系统操作" },
];

const ruleStateList = [
  { value: 1, label: "开启" },
  { value: 0, label: "关闭" },
];

const queryParams = reactive({
  ruleName: undefined,
  operationType: undefined,
  isEnable: undefined,
  pageNum: 1,
  pageSize: 10,
});

const dataList = ref([]);
const total = ref(3);
const loading = ref(false);
const showSearch = ref(false);
// 列显隐信息
const columns = ref([
  { key: 0, label: "序号", visible: true },
  { key: 1, label: "规则名称", visible: true },
  { key: 2, label: "规则类型", visible: true },
  { key: 3, label: "案件剔除条件设置", visible: true },
  { key: 4, label: "状态", visible: true },
  { key: 5, label: "创建人", visible: true },
  { key: 6, label: "创建时间", visible: true },
]);

const getList = () => {
  loading.value = true;
  queryRuleList(queryParams).then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    }).finally(() => {
      loading.value = false;
    });
};

getList();

//状态修改
function stateChange(row) {
  loading.value = true;
  openOrCloseRule(row)
    .then((res) => {
      getList();
      proxy.$modal.msgSuccess("修改成功");
    })
    .catch(() => {
      getList();
    });
}

//删除规则
function removeRule(row) {
  proxy.$modal
    .confirm("删除后相关信息将无法恢复，是否确定删除?")
    .then(function () {
      deleteRule(row.ruleId)
        .then(() => {
          getList();
          proxy.$modal.msgSuccess("操作成功！");
        })
        .catch(() => {
          proxy.$modal.msgError("操作失败！");
        });
    });
}

//编辑规则
function editRule(row) {
  proxy.$refs["addCaseRulesRef"].opendialog(true, row.ruleId);
}

//创建规则
function addRule() {
  console.log('addRule');
  proxy.$refs["addCaseRulesRef"].opendialog(false, undefined);
}

//搜索
function handleQuery() {
  proxy.$refs["queryRef"].validate((valid) => {
    if (valid) {
      getList();
    }
  });
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  getList();
}
</script>
<style scoped>
</style>