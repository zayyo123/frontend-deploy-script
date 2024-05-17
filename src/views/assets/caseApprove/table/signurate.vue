<template>
  <div class="mt20">
    <div class="form">
      <el-form
        :model="queryParams"
        ref="queryRef"
        :inline="true"
        label-position="right"
        label-width="120px"
      >
        <el-form-item label="模板类型" prop="classifyIds">
          <el-select
            v-model="classifyIdsList"
            placeholder="请选择模板类型"
            clearable
            filterable
            multiple
            collapse-tags
            collapse-tags-tooltip
            :reserve-keyword="false"
            @focus="getTemplate"
            style="width: 240px"
          >
            <el-option
              v-for="item in classifyList"
              :key="item.dictLabel"
              :label="item.dictLabel"
              :value="item.dictLabel"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="模板名称：">
          <el-input
            v-model="queryParams.templateName"
            placeholder="模板名称"
            style="width: 255px"
          />
        </el-form-item>
        <el-form-item label="批次号：">
          <el-input
            v-model="queryParams.batchNum"
            placeholder="批次号"
            style="width: 255px"
          />
        </el-form-item>
        <el-form-item label="审核状态：">
          <el-select
            v-model="examineStateList"
            clearable
            filterable
            multiple
            collapse-tags
            collapse-tags-tooltip
            :reserve-keyword="false"
            placeholder="请选择"
            style="width: 255px"
          >
            <el-option
              v-for="(item, index) in statusList"
              :key="index"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">
        查询
      </el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <div class="mt10 mb10" v-if="activeTab == '2'">
      <el-button
        type="primary"
        :disabled="dataList.length == 0 || single"
        v-hasPermi="['signurate:aduitItem:pass']"
        plain
        @click="pass()"
        >通过</el-button
      >
      <el-button
        type="success"
        :disabled="dataList.length == 0 || single"
        v-hasPermi="['signurate:aduitItem:unpass']"
        plain
        @click="unpass()"
        >不通过</el-button
      >
    </div>
    <el-row class="mb30">
      <el-checkbox-group
        v-model="checkedType"
        @change="checkedTypeChange"
        :disabled="dataList.length === 0"
      >
        <el-checkbox
          v-for="item in checkStatus"
          :key="item.label"
          :label="item.label"
          :indeterminate="item.indeterminate"
        />
      </el-checkbox-group>
      <right-toolbar
        :columns="columns"
        @queryTable="getList"
        v-model:showSearch="showSearch"
      ></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-change="tabChange">
      <el-tab-pane label="待处理" name="2"> </el-tab-pane>
      <el-tab-pane label="已同意" name="0"> </el-tab-pane>
      <el-tab-pane label="未同意" name="1"> </el-tab-pane>
      <el-tab-pane label="全部" name="all"> </el-tab-pane>
    </el-tabs>

    <el-table
      v-loading="loading"
      :data="dataList"
      ref="multipleTableRef"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        width="55"
        :selectable="checkSelectable"
        align="center"
      />
      <el-table-column
        label="批次号"
        align="center"
        prop="batchNum"
        :width="180"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="模板类型"
        align="center"
        prop="modelType"
        :width="150"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="模板名称"
        align="center"
        prop="modelName"
        :width="180"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="处理人"
        align="center"
        prop="reviewer"
        :width="120"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="处理时间"
        align="center"
        prop="approveTime"
        :width="180"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="审核状态"
        align="center"
        prop="examineState"
        :width="120"
        v-if="columns[5].visible"
      >
        <template #default="scope">
          <el-popover
            placement="bottom"
            :width="600"
            :ref="`popover-${scope.$index}`"
            trigger="click"
          >
            <template #reference>
              <el-button @click="showPopover(scope.row)" type="text">{{
                scope.row.examineState
              }}</el-button>
            </template>
            <el-table :data="gridData" v-loading="gradLoading">
              <el-table-column width="200" property="approveTime" label="处理时间" />
              <el-table-column
                property="reviewer"
                label="处理人"
                :show-overflow-tooltip="true"
              />
              <el-table-column property="approveStartInfo" label="处理状态" />
              <el-table-column
                  width="180"
                  property="refuseReason"
                  label="原因"
                >
                <template #default="scope">
                    <Tooltip :content="scope.row.refuseReason" :length="10" />
                </template>
              </el-table-column>
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        label="签章状态"
        align="center"
        key="status"
        prop="status"
        :width="120"
        :formatter="statusFor"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="签章文件"
        align="center"
        key="quantity"
        prop="quantity"
        :width="100"
        v-if="columns[7].visible"
      >
        <template #default="scope">
          <router-link
            class="text-primary"
            :to="`/signature/SigDocsList/${scope.row.letterId}`"
            >{{ scope.row.quantity }}</router-link
          >
        </template>
      </el-table-column>
      <el-table-column
        label="备注"
        align="center"
        key="remarks"
        prop="remarks"
        width="200px"
        v-if="columns[8].visible"
      >
        <template #default="scope">
            <Tooltip :content="scope.row.remarks" :length="10" />
        </template>
      </el-table-column>
      <el-table-column
        label="创建人"
        align="center"
        key="createBy"
        prop="createBy"
        show-overflow-tooltip
        v-if="columns[9].visible"
      />
      <el-table-column
        label="创建时间"
        align="center"
        width="250"
        key="createTime"
        prop="createTime"
        show-overflow-tooltip
        v-if="columns[10].visible"
      />
      <el-table-column fixed="right" align="center" width="250" label="操作">
        <template #default="scope">
          <!-- <el-button
            type="primary"
            link
            @click="handlePreview(scope.row)"
            >预览</el-button
          > -->
          <el-button
            type="primary"
            v-hasPermi="['caseApprove:signatureDocuments:downloadSignFile']"
            v-if="scope.row.status == 2"
            link
            @click="downloadSignFile(scope.row)"
            >下载签章文件</el-button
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
    <!-- 新增类型 -->
    <unpassBox ref="unpassBoxRef" @getList="clearIds" />
    <!-- pdf预览 -->
    <previewFile ref="previewFileRef" />
  </div>
</template>

<script setup name="LawAduit">
import previewFile from "@/components/previewFile";
import unpassBox from "../dialog/unpass.vue";
import { downloadFile } from "@/api/signature/signatureDocuments";
import { getTemplateType } from "@/api/system/dict/type";
import {
  getMessageList,
  messagePass,
  getProce,
  getPreviewUrl,
} from "@/api/signature/aduit";
//全局变量
const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);
const showSearch = inject("showSearch");
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const allQuery = ref(false);
// 列表显隐
const columns = ref([
  { key: 0, label: `批次号`, visible: true, width: 50 },
  { key: 1, label: `模版类型`, visible: true, width: 50 },
  { key: 2, label: `模版名称`, visible: true, width: 50 },
  { key: 3, label: `处理人`, visible: true, width: 50 },
  { key: 4, label: `处理时间`, visible: true, width: 50 },
  { key: 5, label: `审核状态`, visible: true, width: 50 },
  { key: 6, label: `签章状态`, visible: true, width: 50 },
  { key: 7, label: `签章文件`, visible: true, width: 50 },
  { key: 8, label: `备注`, visible: true, width: 50 },
  { key: 9, label: `创建人`, visible: true, width: 50 },
  { key: 10, label: `创建时间`, visible: true, width: 50 },
]);
const statusList = ref(["待审核", "审核中", "已通过", "未通过"]);
//勾选信息
const single = ref(true);
const ids = ref([]);
const selectedArr = ref([]);
//多选信息
const classifyList = ref([]);
const classifyIdsList = ref([]);
const examineStateList = ref([]);
//tab切换
const activeTab = ref("2");
//多选字段
const checkMoreList = ref(["classifyNames", "examineState"]);
const checkMoreName = ref([classifyIdsList, examineStateList]);
//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    batchNum: undefined,
    templateName: undefined,
    classifyNames: undefined,
    examineState: undefined,
    approveState: undefined,
  },
});
const { queryParams } = toRefs(data);
//数据参数
const dataList = ref([]);
const total = ref(0);
const gridData = ref([]);
const gradLoading = ref(false);
//获取列表
function getList() {
  loading.value = true;
  checkMoreList.value.forEach((item, index) => {
    queryParams.value[item] =
      checkMoreName.value[index].value.length === 0
        ? undefined
        : checkMoreName.value[index].value.toString();
  });
  queryParams.value.approveState = activeTab.value == "all" ? undefined : activeTab.value;
  getMessageList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

//获取模板数据
function getTemplate() {
  const type = 0;
  getTemplateType("model_type").then((res) => {
    classifyList.value = res.data;
  });
}

// 签章状态
function statusFor(row) {
  if (!row.status) return "--";
  return ["失败", "进行中", "完成"][row.status];
}

//查询操作
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//切换列表
function tabChange() {
  ids.value = [];
  getList();
}

//气泡框展示
function showPopover(row) {
  gradLoading.value = true;
  let req = { id: row.id };
  getProce(req)
    .then((res) => {
      gradLoading.value = false;
      gridData.value = res.rows;
    })
    .catch(() => {
      gradLoading.value = false;
    });
}

//表格行能否选择
function checkSelectable() {
  if (allQuery.value) {
    return false;
  } else {
    return true;
  }
}

/** 多选框选中数据 */
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == dataList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    dataList.value.length > 0 &&
      dataList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    allQuery.value = true;
  } else {
    allQuery.value = false;
  }
}

//通过
function pass() {
  let req = {
    ids: ids.value,
    allQuery:allQuery.value,
    queryParam:{
      batchNum: queryParams.value.batchNum,
      templateName: queryParams.value.templateName,
      classifyNames: queryParams.value.classifyNames,
      examineState: queryParams.value.examineState
    }
  };
  proxy.$modal
    .confirm("是否确认审核？此操作将处理通过，是否确认？")
    .then(function () {
      messagePass(req).then((res) => {
        proxy.$modal.msgSuccess(res.msg);
        getList();
        ids.value = [];
      });
    })
    .catch((err) => {});
}

//不通过
function unpass() {
  let req = {
    ids: ids.value,
    allQuery:allQuery.value,
    queryParam:{
      batchNum: queryParams.value.batchNum,
      templateName: queryParams.value.templateName,
      classifyNames: queryParams.value.classifyNames,
      examineState: queryParams.value.examineState
    }
  };
  proxy.$refs["unpassBoxRef"].opendialog(JSON.parse(JSON.stringify(req)));
}

//清除ids查询
function clearIds(){
  ids.value = []
  getList()
}

//重置操作
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    batchNum: undefined,
    templateName: undefined,
    classifyNames: undefined,
    examineState: undefined,
    approveState: undefined,
  };
  selectedArr.value = [];
  ids.value = [];
  classifyIdsList.value = [];
  examineStateList.value = [];
  getList();
}

//下载签章文件
function downloadSignFile(row) {
  downloadFile({ batchNum: row.batchNum }).then((res) => {
    if (res && res.data && res.data[0]) {
      window.open(res.data[0].fileUrl);
    }
  });
}

// 预览
function handlePreview(row) {
  let req = {
    letterId: row.letterId,
  };
  getPreviewUrl(req)
    .then((res) => {
      if (res.data) {
        const fileUrl = res.data;
        nextTick(() => {
          // window.open(fileUrl)
          proxy.$refs["previewFileRef"].opendialog(fileUrl);
        });
      }
    })
    .catch((error) => {
      proxy.$modal.msgWarning("该批次没有预览的Pdf！");
    });
}

watch(dataList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (allQuery.value) {
      // allQuery.value = false;
      nextTick(() => {
        dataList.value.forEach((item, index) => {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        });
        selectTable()
          .then((res) => {})
          .finally(() => {
            allQuery.value = true;
          });
      });
    } else {
      nextTick(() => {
        dataList.value?.forEach((item, index) => {
          if (ids.value?.includes(item.id)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      });
    }
  }
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(async () => {
    let type = newval[1][0] || checkedType.value[0];
    let select = newval[0];
    let pageIds = select.map((item) => item.id).filter((item) => item);
    //添加选择的数据
    let caseTableIds = dataList.value.map((item) => item.id);
    ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
  });
});
</script>

<style scoped>
.minus-left {
  margin-left: -40px;
}
.select-button {
  float: right;
}
.avatar_img {
  width: 45px;
  height: 45px;
}
.query-reset-btn {
  margin-left: 40px;
}
</style>
