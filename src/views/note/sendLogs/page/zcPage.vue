<template>
  <div>
    <el-form :model="queryParams" ref="queryRef" :inline="true"  label-width="82px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" placeholder="请输入案件ID" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入姓名" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="手机号码" prop="phoneNumber">
        <el-input v-model="queryParams.phoneNumber" placeholder="请输入手机号码" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- <el-form-item label="发送状态" prop="sendStatus">
        <el-select v-model="queryParams.sendStatus" placeholder="请选择发送状态" clearable filterable :reserve-keyword="false"
          style="width: 240px">
          <el-option label="发送中" :value="0" />
          <el-option label="发送失败" :value="1" />
          <el-option label="发送成功" :value="2" />
        </el-select>
      </el-form-item> -->
      <el-form-item label="发起时间" style="width: 320px">
        <el-date-picker v-model="queryParams.sendTime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="关系" prop="relationship">
        <el-input v-model="queryParams.relationship" placeholder="请输入关系" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="类型" prop="smsRecordType">
        <el-select v-model="queryParams.smsRecordType" placeholder="请选择类型" clearable filterable :reserve-keyword="false"
          style="width: 240px">
          <el-option label="自动发送" :value="1" />
          <el-option label="手动发送" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item label="发送人" prop="createdBy" style="width: 320px">
        <el-input v-model="queryParams.createdBy" @input="inputCreatedBy" placeholder="请输入发送人" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="是否回复" prop="sendNum">
        <el-select v-model="queryParams.sendNum" placeholder="请选择是否回复" clearable filterable :reserve-keyword="false"
          style="width: 240px">
          <el-option label="是" :value="1" />
          <el-option label="否" :value="0" />
          <el-option label="全部" value="all" />
        </el-select>
      </el-form-item>
      <el-form-item label="回复时间" style="width: 320px">
        <el-date-picker v-model="queryParams.recvtime" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div style="margin-top: 20px">
      <el-radio-group v-model="activeStatus" @change="antiShake(handleQuery)">
        <el-radio-button name="all" label="all">全部 {{ getStatusNum('all') }}</el-radio-button>
        <el-radio-button name="2" label="2">发送成功 {{ getStatusNum('2') }}</el-radio-button>
        <el-radio-button name="1" label="1">发送失败 {{ getStatusNum('1') }}</el-radio-button>
        <el-radio-button name="0" label="0">发送中 {{ getStatusNum('0') }}</el-radio-button>
      </el-radio-group>
       <el-button
        style="float:right"
        icon="Download"
        v-if="checkPermi([`note:sendLogs:zcPage:export`])"
        :disabled="dataList?.length == 0"
        @click="exportData"
        >导出</el-button
        >
    </div>
    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" class="mt20">
      <el-table-column label="案件ID" align="center" key="caseId" prop="caseId" :width="100"
        :show-overflow-tooltip="true" />
      <el-table-column label="类型" align="center" key="smsRecordType" prop="smsRecordType" :width="120"
        :formatter="smsRecordTypeFor" />
      <el-table-column label="发送人" align="center" key="createdBy" prop="createdBy" :width="120" />
      <el-table-column label="姓名" align="center" key="name" prop="name" :width="120" />
      <el-table-column label="关系" align="center" key="relationship" prop="relationship" :width="120"
        :show-overflow-tooltip="true" />
      <el-table-column label="手机号码" align="center" key="phoneNumber" prop="phoneNumber" :width="180"
        :show-overflow-tooltip="true" />
      <el-table-column label="短信内容" align="left" key="smsContent" prop="smsContent">
        <template #default="scope">
          <el-tooltip placement="top">
            <template #content>
              <p style="max-width:300px;">{{ scope.row.smsContent }}</p>
            </template>
            <div>
              {{ scope.row.smsContent?.length > 40 ? `${scope.row.smsContent?.substring(0, 40)}...` :
                scope.row.smsContent }}
            </div>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="发送状态" align="center" key="sendStatus" prop="sendStatus" :formatter="sendStatusFor"
        :width="100" :show-overflow-tooltip="true" />
      <el-table-column label="发送时间" align="center" key="sendTime" prop="sendTime" :width="180"
        :show-overflow-tooltip="true" />
      <el-table-column label="回复内容" align="center" :width="120" key="replyContent" prop="replyContent">
        <template #default="scope">
          <el-popover placement="bottom" :width="550" :ref="`popover-${scope.$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(scope.row)" :disabled="!scope.row.sendNum || scope.row.sendNum == 0" type="text">
                {{ scope.row.sendNum || 0 }}
              </el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column property="replyContent" label="回复内容" />
              <el-table-column width="200" property="recvtime" label="回复时间" />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
    <!-- 成功弹窗 -->
    <exportTip ref="exportTipRef" />
  </div>
</template>
<script setup name="SendLogs">
import { checkPermi } from "@/utils/permission";
import { selectSendRecords, getContacts, getProce, selectRecordNumber ,exportZcPage} from "@/api/note/sendLogs";
//全局配置
const { proxy } = getCurrentInstance();
//查询参数
const statusList = ref([]);
//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    name: undefined,
    sendIp: 2,
    relationship: undefined,
    phoneNumber: undefined,
    sendStatus: undefined,
    sendTime: undefined,
    recvtime:undefined,
    createdBy:undefined,
    sendNum:undefined,
  },
  rules:{
    createdBy:[
      {
        required: false,
        pattern: /^\S*$/,
        message: "请不要输入空格",
        trigger: "blur",
      },
      {
        required: false,
        pattern: /^[\u4E00-\u9FA5A-Za-z0-9]+$/,
        message: proxy.pleaseInput('文字、数字和字母'),
        trigger: "blur",
      }
    ]
  }
});
const { queryParams ,rules} = toRefs(data);
const rangfiles = ["sendTime","recvtime"];
//表格参数
const dataList = ref([]);
const gridData = ref([]);
const loading = ref(false);
const total = ref(0)
const activeStatus = ref('all')

//获取列表
function getList() {
  loading.value = true;
  const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangfiles)))
  reqForm.sendNum = queryParams.value.sendNum == "all"?undefined:queryParams.value.sendNum;
  reqForm.sendStatus = activeStatus.value == 'all' ? undefined : activeStatus.value
  selectSendRecords(JSON.parse(JSON.stringify(reqForm)))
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

//获取发送状态数据总和
function getContactsList() {
  const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangfiles)))
  reqForm.sendNum = queryParams.value.sendNum == "all"?undefined:queryParams.value.sendNum;
  delete reqForm.pageNum
  delete reqForm.pageSize
  selectRecordNumber(reqForm).then((res) => {
    statusList.value = res.data;
    const sum = res.data.reduce((s, item) => s += item.numbers, 0)
    statusList.value.unshift({ numbers: sum, sendStatus: "all" })
  });
}
getContactsList()

function inputCreatedBy(value){
  queryParams.value.createdBy = value?.replace(/[^\a-\z\A-\Z0-9\u4E00-\u9FA5]/g,'');
}

// 发送类型
function smsRecordTypeFor(row) {
  return ['手动发送', '自动发送'][row.smsRecordType];
}

//查询数据
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
  getContactsList()
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    name: undefined,
    sendIp: 2,
    relationship: undefined,
    phoneNumber: undefined,
    sendStatus: undefined,
    sendTime: undefined,
    recvtime:undefined,
    createdBy:undefined,
    sendNum:undefined,
  };
  getList();
  getContactsList()
}
//气泡框展示
function showPopover(row) {
  let req = {
    id: row.id,
  };
  gridData.value = []
  getProce(req).then((res) => {
    gridData.value = res.rows;
  }).catch(() => {
    loading.value = false;
  });
}
//发送状态
function sendStatusFor(row) {
  return ['发送中', "发送失败", "发送成功"][row.sendStatus]
}

// 根据状态获取数据
function getStatusNum(status) {
  return statusList.value.find(item => item.sendStatus == status)?.numbers || 0
}
//导出记录
function exportData(){
  proxy.$modal.loading("正在导出数据，请稍候...");
  let req = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangfiles)))
  req.sendNum = queryParams.value.sendNum == "all"?undefined:queryParams.value.sendNum;
  req.sendStatus = activeStatus.value == 'all' ? undefined : activeStatus.value
  exportZcPage(req).then((res) =>{
    proxy.$modal.closeLoading();
    proxy.$refs['exportTipRef'].opendialog(res.data);
  }).catch((error) =>{
    proxy.$modal.closeLoading();
  })
}
</script>
<style lang="scss" scoped></style>
