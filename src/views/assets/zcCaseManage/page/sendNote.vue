<template>
  <div class="app-container">
    <div class="step-1" v-if="stepActive == 0">
      <div class="send-title">短信发送</div>
      <div class="send-people">
        <el-table :data="sendList">
          <el-table-column
            label="发短信数量"
            align="center"
            key="count"
            prop="count"
            :width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="发送对象"
            align="center"
            key="relation"
            prop="relation"
            :show-overflow-tooltip="true"
          />
        </el-table>
      </div>
      <div class="note-template">
        <el-table v-loading="loading" :data="templateList">
          <el-table-column
            align="left"
            label="请选择你要发送的短信模板"
            key="templateContent"
            prop="templateContent"
          >
           <template #default="scope">
             <el-radio v-model="radioActive" :label="scope.$index" @click="changeRadio(scope.$index)"></el-radio>
               <el-tooltip placement="top">         
              <template #content>
                  <p style="max-width:300px;">{{scope.row.templateContent}}</p>
                </template>
                <div style="display:inline-block;line-height:30px; vertical-align: top;">
                  <i v-if="scope.row.read != 1" class="reTip" ></i>
                  <span>{{scope.row.templateContent?.length>80?`${scope.row.templateContent?.substring(0,80)}...`:scope.row.templateContent}}</span>
              </div>
            </el-tooltip>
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
      <div class="note-tips">
        <div class="tips">
          <div class="title">参数设置：</div>
          <div class="text">
            注：参数由案件相关字段自动匹配；如案件信息缺失，请联系公司运营人员
          </div>
        </div>
        <div class="tips">
          <div class="title">示例：</div>
          <div class="text">
            【蜘蛛侠】刘小姐先生/小姐，您在办理的业务已到期，应还金额10086.00元，请及时处理。联系电话：4006123456，如已还款请忽略。退订回T
          </div>
        </div>
      </div>
      <div class="mb10 mt10 text-center">
        <el-button @click="toBack">取消</el-button>
        <el-button type="primary" @click="extype == 1?previewDetails():preview()">预览信息</el-button>
      </div>
    </div>
    <div class="step-2" v-if="stepActive == 1">
        <div class="send-title">短信发送</div>
        <div class="note-template">
          <el-table v-loading="loading" :data="noteList">
            <el-table-column
              label="发送手机号码"
              align="center"
              key="phoneNumber"
              prop="phoneNumber"
              :width="120"
            />
            <el-table-column
              label="短信内容"
              align="left"
              key="SmsContent"
              prop="SmsContent"
            >
              <template #default="scope">
              <el-tooltip placement="top">         
            <template #content>
                <p style="max-width:300px;">{{scope.row.SmsContent}}</p>
              </template>
              <div>
                <i v-if="scope.row.read != 1" class="reTip" ></i>
                <span>{{scope.row.SmsContent?.length>60?`${scope.row.SmsContent?.substring(0,60)}...`:scope.row.SmsContent}}</span>
            </div>
          </el-tooltip>
          </template>
        </el-table-column>
          </el-table>
          <pagination
            v-show="noteTotal > 0"
            :total="noteTotal"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            @pagination="extype == 1?previewDetails():getPagePreview()"
          />
        </div>
        <div class="mb10 mt10 text-center">
          <el-button @click="toReturn">取消</el-button>
          <el-button type="primary" :loading="subLoading" @click="extype == 1?submitDetails():submit()">确认发送</el-button>
        </div>
      </div>
      <!-- 发送结果 -->
      <sendResult ref="sendResultRef" />
  </div>
</template>
<script setup name="SendNote">
import { selectAvailableTemplate, getPreview, getSendNote, getPreviewDetails ,getSendNoteDetails } from "@/api/note/template";
import sendResult from "../dialog/sendResult.vue"
//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
//表格属性
const radioActive = ref(0);
const sendList = ref([]);
const templateList = ref([]);
//传递数据
const sendData = ref({});
//预览数据
const noteList = ref([]);
//当前进度
const stepActive = ref(0);
//表格属性
const loading = ref(false);
const total = ref(0);
const noteTotal = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
  },
});
const { queryParams } = toRefs(data);
const extype = ref(0);
const subLoading = ref(false)

//查询表格模板
function getList() {
  loading.value = false;
  selectAvailableTemplate(queryParams.value)
    .then((res) => {
      radioActive.value = 0;
      loading.value = false;
      templateList.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

function changeRadio(index){
  radioActive.value = index;
}

onMounted(() => {
  sendData.value = JSON.parse(localStorage.getItem(`/send-note`));
  let item = {
    count: sendData.value.count,
    relation: sendData.value.relation,
  };
  extype.value = sendData.value?.type?1:0;
  sendList.value.push(item);
});

//案件池进入
//预览
function preview() {
  let req = {
    caseIds: sendData.value.caseIds,
    queryParams: sendData.value.queryParams,
    templateSms: templateList.value[radioActive.value],
  };
  req.queryParams.pageNum = 1;
  getPreview(req).then((res) => {
    loading.value = false;
    noteList.value = res.rows;
    noteTotal.value = res.total;
    stepActive.value = 1;
    queryParams.value.pageNum = 1;
    queryParams.value.pageSize = 10;
  })
  .catch(() => {
    loading.value = false;
  });
}


//预览分页
function getPagePreview() {
  let req = {
    caseIds: sendData.value.caseIds,
    queryParams: sendData.value.queryParams,
    templateSms: templateList.value[radioActive.value]
  };
  req.queryParams.pageNum = queryParams.value.pageNum;
  req.queryParams.pageSize = queryParams.value.pageSize;
  getPreview(req)
    .then((res) => {
      loading.value = false;
      noteList.value = res.rows;
      total.value = res.noteTotal;
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getPagePreview", Function, true);

//提交
function submit() {
  subLoading.value = true;
  let req = {
    caseIds: sendData.value.caseIds,
    queryParams: sendData.value.queryParams,
    templateSms: templateList.value[radioActive.value],
  };
  getSendNote(req)
    .then((res) => {
      // toBack();
      subLoading.value = false;
      // proxy.$modal.msgSuccess("发送短信提交成功，查看进度请查看发送记录页面！");
      openResult(res.data)
    })
    .catch(() => {
      loading.value = false;
      subLoading.value = false;
    });
}

//详情进入
//预览
function previewDetails() {
  let req = {
    caseId:sendData.value.caseId,
    contactsId:sendData.value.contactsId,
    id:templateList.value[radioActive.value].id,
  };
  getPreviewDetails(req).then((res) => {
    loading.value = false;
    noteList.value = res.rows;
    noteTotal.value = res.total;
    stepActive.value = 1;
    queryParams.value.pageNum = 1;
    queryParams.value.pageSize = 10;
  })
  .catch(() => {
    loading.value = false;
  });
}

//提交
function submitDetails() {
  subLoading.value = true;
  let req = {
    caseId:sendData.value.caseId,
    contactsId:sendData.value.contactsId,
    id:templateList.value[radioActive.value].id,
  };
  getSendNoteDetails(req)
    .then((res) => {
      subLoading.value = false;
      openResult(res.data)
      // toBack();
      // proxy.$modal.msgSuccess("发送短信提交成功，查看进度请查看发送记录页面！");
    })
    .catch(() => {
      subLoading.value = false;
      loading.value = false;
    });
}

//打开短信结果
function openResult(data){
  proxy.$refs['sendResultRef'].opendialog(data)
}

//返回上一步
function toReturn() {
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  stepActive.value = 0;
}
//返回
const toBack = () => {
  router.go(-1);
};
</script>
<style lang="scss" scoped>
.send-title {
  font-size: 18px;
  font-weight: 700;
  text-align: center;
  margin: 20px 0px;
}
.send-people,
.note-template,
.note-tips {
  width: 1200px;
  margin: 30px auto;
}

.note-tips{
  .tips{
    margin-top: 10px;
    .text{
      margin-top: 10px;
      margin-left: 10px;
      color:#999
    }
  }
}
:deep(.el-radio__label) {
  display: none;
}
</style>
