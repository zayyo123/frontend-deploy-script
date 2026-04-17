<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="96px"
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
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
    
    <el-row  class="mb10 hint mt20" :gutter="10">
      <el-button type="primary" plain @click="addRule" v-hasPermi="['preallocation:rules:add']">创建规则</el-button>
      <el-tooltip effect="light" placement="bottom-start">
        <div>
          <svg-icon class="hint-item text-warning" icon-class="question" />
        </div>
        <template #content>
          <div class="info-tip">
            <el-icon class="info-tip-icon" :size="16">
              <warning-filled />
            </el-icon>
            <div>
              <p>
                一、案件进入预分案案件池的类型分为以下两种:
              </p>
              <div class="ml20">
                <p>
                · 系统操作类型：通过在预分案池页面点击"更新案件"来触发系统执行更新操作。
              </p>
              <p>
                · 人工操作类型：
              </p>
              <p>
                1） 在资产分案页面的案件列表，选择案件后点击"放入预分案案件池"。
              </p>
              <p>
                2） 在资产分案页面，点击"模板导入预分案案件池"，并上传Excel文件（包含案件ID列表）。
              </p>
              </div>
              <p>
                二、预分案案件池中的案件不会重复,不同方式放入的相同案件,系统会自动进行数据去重,只保留最新方式加入的案件;
              </p>
              <p>
                三、每个规则类型的规则只能开启一条,开启规则状态时,需要把相同规则类型的规则先关闭,再开启当前规则;
              </p>
              <p>
                四、列表第一条和第二条规则,是系统默认生成两条记录作为系统操作的默认规则和扔操作的默认规则,默认开启;
              </p>
            </div>
          </div>
        </template>
      </el-tooltip>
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
          <div v-if="row.assetAllocationStatus">
            资产分配状态：{{ row.assetAllocationStatus }}
          </div>
          <div v-if="row.caseStatus">
            案件状态：{{ row.caseStatus }}
          </div>
          <div v-if="row.repaymentStatus">
            还款状态：{{ row.repaymentStatus }}
          </div>
          <div v-if="row.retainReviewStatus">
            留案审核状态：{{ row.retainReviewStatus }}
          </div>
          <div v-if="row.repaymentReviewStatus">
            结清还款审核状态：{{ row.repaymentReviewStatus }}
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
        label="操作人"
        align="center"
        key="updateUser"
        prop="updateUser"
        :min-width="180"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="操作时间"
        align="center"
        key="updateTime"
        prop="updateTime"
        :min-width="180"
        v-if="columns[6].visible"
      />
      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row, $index }">
          <el-button type="primary" link @click="editRule(row)" v-hasPermi="['preallocation:rules:edit']"
            >编辑规则</el-button
          >
          <el-button
            type="primary"
            link
            @click="removeRule(row)"
            v-hasPermi="['preallocation:rules:del']"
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
  { key: 5, label: "操作人", visible: true },
  { key: 6, label: "操作时间", visible: true },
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
  .info-tip {
  border: unset;
}


:deep(.hint .el-tooltip__trigger) {
  display: inline-flex;
  align-items: center;
  margin-left: 10px;
}
</style>