<template>
  <div class="app-container">
    <el-row class="row-scroll" :gutter="20">
      <el-col :span="6">
        <div class="head-container">
          <el-input v-model="search" placeholder="请输入联系人/联系号码" clearable @click="clearSearch"
            style="margin-bottom: 20px; max-width: 240px">
            <template #append>
              <el-button icon="Search" type="primary" @click="getContactList"></el-button>
            </template>
          </el-input>
        </div>
        <div class="table-box">
          <el-table v-loading="loading" :data="contactData">
            <el-table-column label="联系人/关系" prop="contactRelation" align="center" width="90">
              <template #default="{ row }">
                <div class="wx-Name">
                  {{ row.contactName }}
                  <svg v-if="row.appFlag === '1'" t="1706507293373" class="wx-Icon" viewBox="0 0 1024 1024"
                    version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4264" width="32" height="32">
                    <path
                      d="M669.3 369.4c9.8 0 19.6 0 29.4 1.6C671 245.2 536.9 152 383.2 152 211.6 152 71 269.7 71 416.8c0 85 45.8 156.9 124.2 210.9l-31.1 93.2L273.6 667c39.2 8.2 70.3 16.3 109.5 16.3 9.8 0 19.6 0 31.1-1.6-6.5-21.3-9.8-42.5-9.8-65.4 0.1-135.7 116.2-246.9 264.9-246.9z m-168.4-85c24.5 0 39.2 16.3 39.2 39.2 0 22.9-16.3 39.2-39.2 39.2-24.5 0-47.4-16.4-47.4-39.2 0-24.5 24.6-39.2 47.4-39.2z m-216.3 73.1c-24.7 0-47.8-16.2-47.8-38.8 0-24.3 24.7-38.8 47.8-38.8s39.5 16.2 39.5 38.8c0.1 22.7-16.4 38.8-39.5 38.8z"
                      fill="#24DB5A" p-id="4265"></path>
                    <path
                      d="M953.8 613c0-125.9-124.2-227.2-264.8-227.2-148.8 0-266.5 103-266.5 227.2 0 125.9 117.7 227.2 266.5 227.2 31.1 0 62.1-8.2 93.2-16.3l85 47.4-22.9-78.5c62.1-47.4 109.5-109.5 109.5-179.8z m-351.5-39.2c-14.7 0-31.1-14.7-31.1-31.1 0-14.7 16.3-31.1 31.1-31.1 22.9 0 39.2 16.3 39.2 31.1 0 16.4-14.7 31.1-39.2 31.1z m178-7.6c-14.8 0-31.3-14.6-31.3-30.7 0-14.6 16.5-30.7 31.3-30.7 23.1 0 39.5 16.2 39.5 30.7 0 16.2-16.4 30.7-39.5 30.7z"
                      fill="#24DB5A" p-id="4266"></path>
                  </svg>
                </div>
                <div>{{ row.contactRelation }}</div>
              </template>
            </el-table-column>
            <el-table-column label="联系号码【状态｜归属地】" prop="contactPhone" width="110" align="center">
              <template #default="{ row }">
                <span> {{ `${row.contactPhone}` }}</span>
                <span v-if="!imgFor()">
                  <el-icon class="note-icon" color="#409eff" :size="18" v-if="row.phoneState == 0" @click="toNote(row)">
                    <ChatLineSquare />
                  </el-icon>
                  <el-icon class="note-icon" color="#b6b4b4" v-else :size="18">
                    <ChatLineSquare />
                  </el-icon>
                </span>
                <span>{{
                  `【${row.phoneStateInfo} | ${row.phoneLocation || "--"}】`
                }}</span>
              </template>
            </el-table-column>
            <el-table-column label="导入来源" prop="contactPhone" width="110" align="center">
              <!-- <template #default="{ row }">
                <span> {{ `${row.contactPhone}` }}</span>
                <span v-if="!imgFor()">
                  <el-icon class="note-icon" color="#409eff" :size="18" v-if="row.phoneState == 0" @click="toNote(row)">
                    <ChatLineSquare />
                  </el-icon>
                  <el-icon class="note-icon" color="#b6b4b4" v-else :size="18">
                    <ChatLineSquare />
                  </el-icon>
                </span>
                <span>{{
                  `【${row.phoneStateInfo} | ${row.phoneLocation || "--"}】`
                }}</span>
              </template> -->
            </el-table-column>
            <el-table-column label="添加人" prop="remarks" align="center" width="220">
              <template #default="{ row }">
                <el-dropdown trigger="hover" @command="handlesCommand">
                  <el-icon><more-filled /></el-icon>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item :command="{ data: row, func: edit }">编辑</el-dropdown-item>
                      <el-dropdown-item v-if="row.phoneState == '1'"
                        :command="{ data: { row: row, type: '0' }, func: changePhoneClean, }">
                        有效
                      </el-dropdown-item>
                      <el-dropdown-item v-else :command="{ data: { row: row, type: '1' }, func: changePhoneClean, }">
                        无效
                      </el-dropdown-item>
                      <el-dropdown-item :command="{ data: row, func: remove }">删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
                <div>
                </div>
                <div>添加人：{{ `${row.createBy} ${row.createTime.split(' ')[0]}` }}</div>
              </template>
            </el-table-column>
            <el-table-column label="备注" prop="remarks" align="center" width="220">
              <template #default="{ row }">
                <el-input
                  v-model="row.remarks"
                  type="textarea"
                  :autosize="{ minRows: 1 }"
                  placeholder="请输入备注"
                  @input="debounceInput(row)"
                  class="custom-input"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :span="18">
        <div class="warp">
          <div class="case-title mb20">
            <div class="stamp">
              <caseLabel v-if="caseInfoData.infoBase && caseInfoData.infoBase.labelAsset"
                :code="caseInfoData.infoBase.labelAsset" :text="caseInfoData.infoBase.labelAssetInfo" />
              <div v-else>暂无标签</div>
            </div>
            <div class="ml10">（案件ID：{{ route.params.caseId }}）</div>
          </div>

          <caseInfo :infoBase="caseInfoData.infoBase" :infoLoan="caseInfoData.infoLoan" :imgFor="imgFor"
            :jointDebtData="caseInfoData.jointDebtInfo" :infoExtras="caseInfoData.infoExtras"
            :infoPlan="caseInfoData.infoPlan" :caseId="route.params.caseId" :count="caseInfoData.count"
            :accounts="caseInfoData.accounts" />

          <caseRecord :caseId="route.params.caseId" />
        </div>
      </el-col>
    </el-row>

    <!-- 编辑备注 -->
    <el-dialog title="编辑备注" v-model="open">
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item label="状态" prop="phoneState">
          <el-radio-group v-model="form.phoneState" @change="editRemark">
            <el-radio label="0">有效</el-radio>
            <el-radio label="1">无效</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input type="textarea" v-model="form.remarks" :rows="5" show-word-limit maxlength="300"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取消</el-button>
          <el-button :loading="subloading" type="primary" @click="submit">提交</el-button>
        </div>
      </template>
    </el-dialog>
    <lawsuitAging ref="lawsuitAgingRef" />
    <fixedBtn>
      <div class="fixed-operation-btn">
        <el-button type="primary" @click="openLawsuit">诉讼时效</el-button>
      </div>
    </fixedBtn>
  </div>
</template>

<script setup name="CaseDetails">
import discontinuation from "@/assets/images/discontinuation.png";
import settle from "@/assets/images/settle.png";
import caseInfo from "./caseInfo";
import caseRecord from "./caseRecord";
import fixedBtn from "@/components/fixedBtn";
import lawsuitAging from "./components/lawsuitAging";
import caseLabel from "@/components/CaseLabel/index";
import { contactList, editContact, getCaseInfo, deleteContactApi } from "@/api/details/details";

const { proxy } = getCurrentInstance();

const router = useRouter();
const route = useRoute();
const search = ref(undefined);
const loading = ref(false);
const contactData = ref([]); //案件联系人

const open = ref(false);
const subloading = ref(false);
const data = reactive({
  form: {},
  rules: {},
});

const { form, rules } = toRefs(data);

const caseInfoData = ref({}); //案件所有信息

//输入框事件防抖
const createDebounce = (fn, delay = 1000) => {
  let timer = null;
  return (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(null, args);
    }, delay);
  };
};

// 处理输入事件
const handleInput = async (row) => {
  console.log("我已经发送了");
  // try {
  //   const res = await getRemark(row.id);
  //   if (res.data) {
  //     row.remarks = res.data;
  //   }
  // } catch (error) {
  //   console.error('获取备注失败:', error);
  // }
};

// 创建防抖版本的输入处理函数
const debounceInput = createDebounce(handleInput);
//打开编辑
function edit(data) {
  reset();
  form.value.id = data.id;
  form.value.remarks = data.remarks;
  if (!form.value.remarks || form.value.remarks == "") {
    form.value.remarks = data.phoneState == "0" ? "有效；" : "无效";
  }
  form.value.phoneState = data.phoneState;
  open.value = true;
}

//编辑remark
function editRemark() {
  let strs = ["有效；", "无效；"];
  let remarks = form.value.remarks;
  if (remarks && remarks != "") {
    let reg = /^有效；|无效；/;
    remarks = remarks.replace(reg, "");
  }
  form.value.remarks = strs[form.value.phoneState] + (remarks || "");
}

//获取案件联系人列表
function getContactList() {
  loading.value = true;
  let obj = {
    search: search.value,
    caseId: route.params.caseId,
    pageNum: 1,
    pageSize: 100,
  };
  contactList(obj).then((res) => {
    contactData.value = res.rows;
  }).finally(() => loading.value = false);
}
getContactList();

//清除查询
function clearSearch() {
  search.value = undefined;
  getContactList();
}

//获取案件信息
getCaseInfo(route.params.caseId).then((res) => {
  caseInfoData.value = res.data;
});

//联系人备注操作
function handlesCommand(command) {
  command.func(command.data);
}

// 删除联系人
function remove(data) {
  const content = `请确认是否删除《${data.contactName}》联系人？`
  proxy.$modal.confirm(content).then(() => {
    deleteContactApi(data).then(() => {
      getContactList()
      proxy.$modal.msgSuccess('操作成功！')
    })
  })
}

//编辑号码状态
function changePhoneClean(data) {
  let strs = ["有效；", "无效；"];
  let req = {
    id: data.row.id,
    phoneState: data.type,
  };
  req.remarks = data.row.remarks
    ? data.row.remarks.replace(/^有效；|无效；/, strs[data.type])
    : strs[data.type];
  editContact(req).then(() => {
    getContactList();
  });
}

//重置remark表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    phoneState: undefined,
    remarks: undefined,
  };
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//批量发送信息
function toNote(row) {
  let req = {
    count: 1,
    relation: row.contactRelation,
    contactsId: row.id,
    caseIds: [row.caseId],
    caseId: row.caseId,
    type: 1,
  };
  sessionStorage.setItem(`/send-note`, JSON.stringify(req));
  router.push(`/note/send-note/operate`);
}
//提交
function submit() {
  subloading.value = true;
  editContact(form.value)
    .then(() => {
      cancel();
      getContactList();
    })
    .finally(() => {
      subloading.value = false;
    });
}

// 打开诉讼时效
function openLawsuit() {
  proxy.$refs["lawsuitAgingRef"].openDialog();
}
// 改变图片
function imgFor() {
  const imgObj = { 2: discontinuation, 6: settle };
  const state = caseInfoData.value.settleState == 1 ? 6 : caseInfoData.value.caseState;
  return imgObj[state];
}
</script>

<style lang="scss" scoped>
.fixed-operation-btn {
  display: flex;
  flex-direction: column;

  .el-button {
    width: 32px;
    height: auto;
    padding: 15px 8px;
    margin-left: 0;
    margin-bottom: 10px;
  }

  :deep(.el-button > span) {
    text-align: center;
    writing-mode: vertical-rl;
  }
}

.table-box {
  height: calc(100vh - 155px);
  overflow: hidden;
  overflow-y: scroll;
}

.app-container {
  height: calc(100vh - 84px);
}

.warp {
  height: 100%;
  overflow-y: auto;

  .case-title {
    height: 40px;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    background-color: rgba(238, 239, 244, 0.39);
    padding: 0 20px;
    font-size: 14px;
    font-weight: 450;
    color: #515a6e;

    .stamp {
      display: flex;
      justify-content: flex-start;
      align-items: center;
    }
  }
}

.app-container> :deep(.el-row) {
  height: 100%;
}

.row-scroll :deep(.el-col) {
  height: 100%;
}

.row-scroll :deep(.el-form--inline .el-form-item) {
  width: 100%;
}

.note-icon {
  line-height: 30px;
  vertical-align: middle;
  margin-left: px;
  cursor: pointer;
}

.wx-Name {
  position: relative;
}

.wx-Icon {
  position: absolute;
  /* right: 12px; */
  bottom: 0px;
  width: 20px;
}

.custom-input {
  :deep(.el-input__wrapper) {
    box-shadow: none !important;
    padding: 0;
    background: transparent;
  }
  :deep(.el-textarea__inner) {
    text-align: left; 
    padding: 0;
    resize: none;
    border: none;
    box-shadow: none !important;
    background: transparent;

    &:focus {
      box-shadow: none !important;
      border: none !important;
      outline: none !important;
    }
  }
  :deep(.el-input__count) {
    background: transparent;
    padding: 0;
    height: 20px;
    line-height: 20px;
  }
  :deep(.el-textarea__inner::placeholder) {
    text-align: center;  
  }
}
</style>
