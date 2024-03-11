<template>
  <div class="template-manage">
    <div class="operation-area mb20">
      <el-button
        v-hasPermi="['note:template:addNote']"
        type="primary"
        plain
        @click="addNoteTemplate(0)"
        >添加短信模板</el-button
      >
    </div>
    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
      <el-table-column
        label="短信签名"
        align="center"
        key="autographName"
        prop="autographName"
        :width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="模板内容"
        align="left"
        key="templateContent"
        prop="templateContent"
        :width="700"
      >
        <template #default="{ row }">
          <div v-html="setContent(row.templateContent)"></div>
        </template>
      </el-table-column>
      <el-table-column
        label="通道字段"
        align="center"
        width="100px"
        key="smsChannel"
        prop="smsChannel"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="模板类型"
        align="center"
        width="100px"
        key="smsType"
        prop="smsType"
        :formatter="smsTypeFor"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="审核状态"
        align="center"
        width="180px"
        key="examine"
        prop="examine"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row }">
          <span>{{ examineFor(row) }}</span>
          <span class="ml10 examine-class">
            <el-icon v-if="row.examine == 1" :size="14" color="#fff" class="clock-icon"
              ><Clock
            /></el-icon>
            <el-icon v-else-if="row.examine == 2" :size="16" color="#2ecc71"
              ><SuccessFilled
            /></el-icon>
            <el-popover
              v-else-if="row.examine == 3"
              placement="top"
              :width="400"
              trigger="click"
            >
              <template #reference>
                <el-icon :size="16" color="#f70707"><WarningFilled /></el-icon>
              </template>
              <div class="error-reason">
                {{ row.reason }}
              </div>
            </el-popover>
          </span>
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        align="center"
        width="150px"
        key="status"
        prop="status"
      >
        <template #default="scope">
          <el-switch
            class="myswitch"
            v-model="scope.row.status"
            active-color="#2ECC71"
            :active-value="0"
            :inactive-value="1"
            active-text="启用"
            inactive-text="禁用"
            v-if="checkPermi(['note:template:status'])"
            @change="stateChange(scope.row)"
          ></el-switch>
          <span class="ml10">{{ scope.row.status == 0 ? "启用" : "禁用" }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="每天允许最多发送次数"
        align="center"
        width="180px"
        key="allowMaxNum"
        prop="allowMaxNum"
      ></el-table-column>
      <el-table-column
        label="添加人"
        align="center"
        width="100px"
        key="createdBy"
        prop="createdBy"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="添加时间"
        align="center"
        key="createdTime"
        prop="createdTime"
        :show-overflow-tooltip="true"
        :width="180"
      />
      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            v-hasPermi="['note:template:del']"
            @click="removeNoteTemplate(row)"
            >删除</el-button
          >
          <el-button
            type="primary"
            link
            v-hasPermi="['note:template:edit']"
            @click="addNoteTemplate(1, row)"
            >编辑</el-button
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
    <!-- 短信模板 -->
    <addNoteDialog @getList="getList" ref="addNoteDialogRef" />
  </div>
</template>
<script setup>
import {
  getNoteTab,
  getSelectTemplate,
  getSelectAutograph,
  deleteAutograph,
  deleteTemplate,
  updateTemplate,
  updateTemplateStatus,
} from "@/api/note/template";
import addNoteDialog from "../dialog/addNote";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance();
const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
//短信关键字数组
const keyWordList = ref([]);
//请求参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
  },
});
const { queryParams } = toRefs(data);

//查询列表
function getList() {
  loading.value = false;
  getSelectTemplate(queryParams.value)
    .then((res) => {
      loading.value = false;
      dataList.value = res.rows;
      total.value = res.total;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

//添加模板
function addNoteTemplate(type, row) {
  let req = row;
  proxy.$refs["addNoteDialogRef"].opendialog(type, req);
}


//删除签名
function removeNoteTemplate(row) {
  let req = { id: row.id };
  proxy.$modal
    .confirm("是否确定删除该短信模板？删除后相关信息将无法恢复!")
    .then(function () {
      loading.value = true;
      return deleteTemplate(req);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("操作成功！");
    })
    .catch((err) => {
      loading.value = false;
    });
}

//查询短信枚举
function getTabList() {
  getNoteTab()
    .then((res) => {
      keyWordList.value = res.data;
    })
    .catch(() => {});
}
getTabList();

//模板字体变红
function setContent(text) {
  let formatterText = text;
  //text 是否存在
  if (!text || text.length == 0) return `--`;
  //枚举数组等于0
  if (keyWordList.value.length == 0) return text;
  //替换开始
  keyWordList.value.forEach((item, index) => {
    if (formatterText.indexOf(item.code) > -1) {
      let code = item.code.replace(/\[/g, ``).replace(/\]/g, ``);
      console.log();
      formatterText = formatterText.replace(
        new RegExp(code, "g"),
        `<span style="color:red">${item.code}</span>`
      );
      formatterText = formatterText.replace(/\[\</g, `<`);
      formatterText = formatterText.replace(/\>\]/g, `>`);
    }
  });
  return formatterText;
}
//模板类型
function smsTypeFor(row) {
  return ["轻催模板", "重催模板", "通知模板"][row.smsType];
}

//状态修改
function stateChange(row) {
  updateTemplateStatus({
    id: row.id,
    status: row.status,
  })
    .then((res) => {
      proxy.$modal.msgSuccess("修改成功");
      getList();
    })
    .catch(() => {
      getList();
      //   row.status = row.status === "0" ? "1" : "0";
    });
}

// 审核状态
function examineFor(row) {
  const obj = { 1: "待审核", 2: "审核成功", 3: "审核失败" };
  return obj[row.examine];
}
</script>
<style lang="scss" scoped>
.examine-class {
  position: relative;
  top: 3px;
}
:deep(.myswitch.el-switch .el-switch__core) {
  width: 60px !important;
}
:deep(.el-switch .el-switch__label) {
  width: 60px !important;
}
.clock-icon {
  background-color: var(--theme) !important;
  border-radius: 50%;
}
</style>
