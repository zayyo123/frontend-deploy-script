<template>
  <div class="app-container">
    <el-row class="mb10 mt10">
      <el-col>
        <el-button type="primary" plain @click="addSendSet()" v-if="checkPermi(['note:automatic:add'])">自动发送配置</el-button>
        <el-tooltip class="hint" effect="light" v-if="checkPermi(['note:automatic:add'])" placement="right">
          <svg-icon class="hint-item" icon-class="question" />
          <template #content>
            <p style="color:#409eff">
              自动发送配置修改后立即生效。每日限制发送一次
            </p>
          </template>
        </el-tooltip>
      </el-col>
    </el-row>
    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" class="mt20">
      <el-table-column
        label="ID"
        align="center"
        key="id"
        prop="id"
        :width="100"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="实际逾期天数"
        align="center"
        key="overDueDay"
        prop="overDueDay"
        :width="120"
      />
      <el-table-column label="短信模板" align="left" key="smsTemplateContent" prop="smsTemplateContent" :width="690">
        <!-- <template #default="scope">
          <el-tooltip placement="top">
            <template #content>
              <p style="max-width: 300px">{{ scope.row.smsTemplateContent }}</p>
            </template>
            <div>
              <span>{{
                scope.row.smsTemplateContent?.length > 50
                  ? `${scope.row.smsTemplateContent?.substring(0, 50)}...`
                  : scope.row.smsTemplateContent
              }}</span>
            </div>
          </el-tooltip>
        </template> -->
      </el-table-column>
      <el-table-column label="发送时间" align="center" key="sendTime" prop="sendTime" :width="180"
        :show-overflow-tooltip="true" />
      <el-table-column label="产品" align="center" key="assetProductNames" prop="assetProductNames" :width="180">
        <template #default="scope">
          <div>
            <Tooltip :content="scope.row.assetProductNames" :length="10" />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="发送时间" align="center" key="sendTime" prop="sendTime" :width="180"
        :show-overflow-tooltip="true" />
      <el-table-column label="状态" align="center" key="status">
        <template #default="scope">
          <el-switch class="myswitch" v-model="scope.row.status" active-value="0" inactive-value="1" active-text="开"
            inactive-text="关" v-if="checkPermi(['note:automatic:status'])" @change="stateChange(scope.row)"></el-switch>
          <span v-else>{{ scope.row?.status == 0 ? "开启" : "关闭" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row }">
          <el-button type="primary" link @click="addSendSet(row)"
            v-if="checkPermi(['note:automatic:edit'])">修改</el-button>
          <el-button type="primary" link v-if="row?.status == 1 && checkPermi(['note:automatic:del'])"
            @click="removeSendSet(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
    <!-- 自动发送配置 -->
    <addSendSetVue ref="addSendSetVueRef" @getList="getList" />
  </div>
</template>
<script setup name="automatic">
import addSendSetVue from "./dialog/addSendSet.vue"
import { selectSendTask, delSend, editSendStatus } from "@/api/note/automatic";
import { checkPermi } from "@/utils/permission";
//全局配置
const { proxy } = getCurrentInstance();
//查询参数
const statusList = ref([]);
//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
  },
});
const { queryParams } = toRefs(data);
const rangfiles = ["sendTime"];
//表格参数
const dataList = ref([]);
const loading = ref(false);
const total = ref(0);

//获取列表
function getList() {
  loading.value = false;
  selectSendTask(queryParams.value)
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

//查询数据
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//添加自动发送配置
function addSendSet(row) {
  if (row) {
    let req = JSON.parse(JSON.stringify(row))
    proxy.$refs['addSendSetVueRef'].opendialog(req)
  } else {
    proxy.$refs['addSendSetVueRef'].opendialog()
  }
}

//删除
function removeSendSet(row) {
  let req = {
    id: row.id
  }
  proxy.$modal
    .confirm('是否确认删除表ID为"' + row.id + '"的数据项？')
    .then(function () {
      loading.value = true;
      return delSend(req);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    })
    .catch(() => { loading.value = false });
}


//状态修改
function stateChange(row) {
  loading.value = true;
  let req = {
    id: row.id,
    status: row.status
  }
  editSendStatus(req)
    .then((res) => {
      getList();
      proxy.$modal.msgSuccess("修改成功");
    })
    .catch(() => {
      getList();
      //   row.state = row.state === "0" ? "1" : "0";
    });
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
  };
  getList();
}
</script>
<style lang="scss" scoped>
.hint-item {
  font-size: 18px;
  color: var(--theme);
  cursor: pointer;
  margin-left: 10px;
}
</style>
