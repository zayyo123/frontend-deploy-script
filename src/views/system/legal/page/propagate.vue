<template>
  <div v-if="!pageStatus">
    <el-form :model="queryParams" ref="queryRef" :inline="true">
      <el-form-item prop="search">
        <el-input
          v-model="queryParams.search"
          clearable
          placeholder="请输入搜索关键词"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
      <el-form-item>
        <div style="position: relative">
          <el-button type="primary" icon="Plus" plain @click="handleAdd" v-hasPermi="['system:propagate:create']"
            >新建公告</el-button
          >
          <el-tooltip effect="light" placement="bottom-start">
            <div>
              <svg-icon class="hint-item text-warning" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <el-icon class="info-tip-icon" :size="16"><warning-filled /></el-icon>
                <div>
                  <p>提示：</p>
                  <p>
                    1、创建的公告只允许开启一条，用于资管平台及催收管理平台用户每天第一次登录时阅读的公告；
                  </p>
                </div>
              </div>
            </template>
          </el-tooltip>
        </div>
      </el-form-item>
    </el-form>
    <el-row class="h32 mb8">
      <right-toolbar @queryTable="getList" :types="[2]"></right-toolbar>
    </el-row>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="标题" prop="legalName" align="center" />
      <el-table-column label="发布时间" prop="createTime" align="center" />
      <el-table-column label="状态" prop="state" align="center">
        <template #default="{ row }">
          <el-switch
            class="myswitch"
            v-model="row.state"
            active-color="#2ECC71"
            :active-value="0"
            :inactive-value="1"
            active-text="开"
            inactive-text="关"
            @change="tableStateChange(row)"
            v-if="checkPermi(['system:propagate:status'])"
          ></el-switch>
          <span v-else>{{row.state == 0?'开启':'关闭'}}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row, $index }">
          <el-button type="primary"  v-hasPermi="['system:propagate:edit']" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="primary"  v-hasPermi="['system:propagate:del']" link @click="handleDel(row, $index)">删除</el-button>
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
  <div v-else class="rich-text">
    <div class="header mb20">
      <div class="title">发布公告</div>
      <div>
        <span class="text-danger">*</span>
        <span class="ml5 hint">为必填项</span>
      </div>
    </div>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="78px">
      <el-form-item label="公告标题" prop="legalName">
        <el-input
          v-model="form.legalName"
          placeholder="请输入公告标题"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="详情" prop="remark">
        <el-input v-show="false" v-model="form.remark" type="textarea" />
        <myEditor v-model:modelValue="form.remark" :imgUploadUrl="uploadurl" />
      </el-form-item>
      <el-form-item label="状态" prop="state">
        <el-switch
          class="myswitch"
          v-model="form.state"
          active-color="#2ECC71"
          :active-value="0"
          :inactive-value="1"
          active-text="开"
          inactive-text="关"
        ></el-switch>
        <span class="hint ml5">默认开启状态</span>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button @click="cancel"> 返 回 </el-button>
      <el-button type="primary" plain :loading="subloading" @click="submit">
        发 布
      </el-button>
    </div>
  </div>
</template>

<script setup>
import axios from "axios";
import { getToken } from "@/utils/auth";
import { checkPermi } from "@/utils/permission";
import myEditor from "@/components/MyEditor";

import {
  getPersuadeLists,
  getPersuade,
  deletedPersuade,
} from "@/api/system/legal/propagate";
const { proxy } = getCurrentInstance();

const pageStatus = ref(null);
const loading = ref(false);
const subloading = ref(false);
const total = ref(0);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    search: undefined,
  },
  form: {},
  rules: {
    legalName: [{ required: true, message: proxy.pleaseInput('公告标题'), trigger: "blur" }],
    remark: [{ required: true, message: proxy.pleaseInput('公告内容'), trigger: "blur" }],
    state: [{ required: true }],
  },
});
const { queryParams, form, rules } = toRefs(data);
const dataList = ref([]);

const uploadurl = ref(import.meta.env.VITE_APP_BASE_API + "/file/upload");
const updataurl = ref("/caseManage/setup/legal/updatePersuade");
const addurl = ref("/caseManage/setup/legal/addPersuade");

//获取列表
function getList() {
  loading.value = true;
  getPersuadeLists(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    search: undefined,
  };
  getList();
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    legalName: undefined,
    remark: undefined,
    state: 0,
  };
}

//取消
function cancel() {
  reset();
  pageStatus.value = undefined;
  getList();
}

//新建
function handleAdd() {
  reset();
  pageStatus.value = "add";
}

//状态开关
function tableStateChange(row) {
  let req = {};
  getPersuade(row.id)
    .then((res) => {
      req = res.data;
      req.state = row.state;
      delete req.params;
      proxy
        .myAxios(updataurl.value, req)
        .then((res) => {
          proxy.$modal.msgSuccess("修改成功！");
        })
        .finally(() => {
          getList();
        });
    })
    .catch(() => {
      getList();
    });
}

//编辑
function handleEdit(row) {
  reset();
  getPersuade(row.id).then((res) => {
    form.value = res.data;
    pageStatus.value = "edit";
  });
}

//删除
function handleDel(row, index) {
  proxy.$modal
    .confirm('是否确认删除标题为"' + row.legalName + '"的数据项？')
    .then(function () {
      loading.value = true;
      return deletedPersuade([row.id]);
    })
    .then(() => {
      dataList.value.splice(index, 1);
      proxy.$modal.msgSuccess("删除成功");
    }).catch(() =>{
      loading.value = false;
    });
}

//提交
function submit() {
  subloading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      delete form.value.params;
      if (form.value.id) {
        proxy
          .myAxios(updataurl.value, form.value)
          .then((res) => {
            proxy.$modal.msgSuccess("修改成功！");
            cancel();
          })
          .finally(() => {
            subloading.value = false;
          });
      } else {
        proxy
          .myAxios(addurl.value, form.value)
          .then((res) => {
            proxy.$modal.msgSuccess("发布成功！");
            cancel();
          })
          .finally(() => {
            subloading.value = false;
          });
      }
    } else {
      subloading.value = false;
    }
  });
}
</script>

<style lang="scss" scoped>
.info-tip {
  border: unset;
}
.hint-item {
  font-size: 18px;
  cursor: pointer;
}
:deep(.el-tooltip__trigger) {
  display: inline-flex;
  align-items: center;
  margin-left: 10px;
}

.rich-text {
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 38px;
    background-color: #f9f9f9;
    padding: 0 20px;
  }
}
.hint {
  font-size: 14px;
  color: #888888;
}
</style>
