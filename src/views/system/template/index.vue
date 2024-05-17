<template>
  <div class="app-container">
    <div class="app-content">
      <div class="app-query">
        <el-form :model="queryParams" ref="queryRef" :inline="true">
          <el-form-item label="模板类型" prop="classifyLabel">
            <el-select v-model="queryParams.classifyLabel" style="width: 240px" clearable filterable multiple
              placeholder="请选择模板类型">
              <el-option v-for="item in classifyList" :key="item.dictValue" :label="item.dictLabel"
                :value="item.dictValue" />
            </el-select>
          </el-form-item>
          <el-form-item label="模板名称" prop="templateName">
            <el-select v-model="queryParams.templateName" clearable filterable style="width: 240px" @focus="getTemplate"
              multiple collapse-tags collapse-tags-tooltip placeholder="请选择模板名称">
              <el-option v-for="(item, index) in templateList" :key="index" :label="item.info" :value="item.info" />
            </el-select>
          </el-form-item>
          <el-form-item label="创建人" prop="createBy">
            <el-input v-model="queryParams.createBy" style="width: 240px" placeholder="请输入创建人" />

          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">查询</el-button>
            <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="mb20">
          <el-button type="primary" v-hasPermi="['lawyer:template:add']" plain @click="addTemplate()">创建模板</el-button>
          <el-button type="warning" v-hasPermi="['lawyer:template:addPDF']" plain @click="addPDFStencil()">创建PDF模版</el-button>
        </div>
      </div>
      <el-table v-loading="loading" :data="dataList">
        <el-table-column label="编号" align="center" prop="templateCode" show-overflow-tooltip />
        <el-table-column label="模板类型" align="center" prop="classifyLabel" :formatter="templateFor"
          show-overflow-tooltip />
        <el-table-column label="模板名称" align="center" prop="templateName" show-overflow-tooltip />
        <el-table-column label="创建人" align="center" prop="createBy" show-overflow-tooltip />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <el-switch v-model="scope.row.status" :loading="loading" :active-value="0" :inactive-value="1"
              @change="setStatus(scope.row)" active-color="#13ce66" />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="180px">
          <template #default="scope">
            <el-button type="primary" link v-hasPermi="['lawyer:template:details']"
              @click="templateDetails(scope.row)">预览</el-button>
            <el-button type="primary" link v-hasPermi="['lawyer:template:edit']"
              @click="addTemplate(scope.row)">修改</el-button>
            <el-button type="primary" link v-hasPermi="['lawyer:template:del']" @click="removeTemplate(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-area">
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize" @pagination="getList" />
      </div>
    </div>

    <!-- 详情 -->
    <templateDetailsBox ref="templateDetailsBoxRef" />
  </div>
</template>

<script setup name="TemplateIndex">
import { getTemplateList, editStatus, delTemplate } from "@/api/lawyer/template";
import { getTemplateType } from "@/api/system/dict/type.js";
import { getTemplateOptions } from "@/api/lawyer/lawyer";
import templateDetailsBox from "./page/templateDetails";
//全局变量
const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);
//多选数据
const classifyList = ref([]);
const templateList = ref([]);
const sendTime = ref(0);
//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    classifyLabel: undefined,
    createBy: undefined,
    templateName: undefined,
  },
});
const { queryParams } = toRefs(data);
//数据参数
const dataList = ref([]);
const total = ref(0);
//获取列表
function getList() {
  sendTime.value = +new Date();
  const curTime = +new Date();
  loading.value = true;
  const reqForm = JSON.parse(JSON.stringify(queryParams.value))
  reqForm.classifyLabel = reqForm.classifyLabel && reqForm.classifyLabel.toString()
  reqForm.templateName = reqForm.templateName && reqForm.templateName.toString()
  !reqForm.classifyLabel && delete reqForm.classifyLabel
  !reqForm.templateName && delete reqForm.templateName
  getTemplateList(JSON.parse(JSON.stringify(reqForm)))
    .then((res) => {
      if (sendTime.value == curTime) {
        dataList.value = res.rows;
        total.value = res.total;
        loading.value = false;
      }
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

// 删除
function removeTemplate(row) {
  proxy.$modal.confirm(`是否确认删除该模板？`).then(() => {
    loading.value = true;
    const reqForm = {
      id: row.id,
      templateCode: row.templateCode,
      templateName: row.templateName,
    };
    delTemplate(reqForm).then((res) => {
      if (res.code == 200) {
        proxy.$modal.msgSuccess("操作成功！");
        loading.value = false;
        getList();
      }
    });
  });
}

//获取分类数据
function getClassify() {
  classifyList.value = [];
  getTemplateType("model_type").then((res) => {
    classifyList.value = res.data;
  });
}
getClassify();

//获取模板数据
function getTemplate() {
  getTemplateOptions().then((res) => {
    templateList.value = res.data;
  });
}
getTemplate();

// 多选框选中数据  创建或者添加模版
function addTemplate(row) {
  if (row) {
    router.push(`/template/editTemplate/${row.id}`);
  } else {
    router.push("/template/addTemplate");
  }
}

// 创建PDF模板
function addPDFStencil(row) {
  if (row) {
    // router.push(`/template/editTemplate/${row.id}?isCompress=1`);
    router.push({ path: `/template/editTemplate/${row.id}`, query: { isCompress: true } });
  } else {
    // router.push("/template/addTemplate?isCompress=1");
    router.push({ path: "/template/addTemplate", query: { isCompress: true } });
  }
}


// 导入模板
function ImportTemplate() {
  router.push({ path: "/template/addTemplate", query: { isCompress: true } });
}

//查询操作
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置操作
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    templateIds: undefined,
    createBy: undefined,
    classifyIds: undefined,
  };
  getList();
}

//停用
function setStatus(row) {
  const req = { status: row.status, id: row.id,classifyLabel:row.classifyLabel };
  const statusText = row.status == 1 ? "停用" : "启用";
  proxy.$modal
    .confirm(`是否确认${statusText}？此操作将${statusText}该模板，是否确认？`)
    .then(() => {
      editStatus(req).then((res) => {
        getList();
      });
    })
    .catch(() => {
      getList();
    });
}
// 格式化模板类型
function templateFor(row) {
  return classifyList.value.find(item => item.dictValue == row.classifyLabel)?.dictLabel
}

//模板详情
function templateDetails(row) {
  proxy.$refs["templateDetailsBoxRef"].opendialog(row.id);
}
</script>
<style lang="scss" scoped>
.el-cascader {
  :deep(.el-cascader__tags) {
    left: -3px;
  }
}
</style>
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
</style>
