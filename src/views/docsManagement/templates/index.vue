<template>
  <div class="app-container">
    <div class="form">
      <el-form :model="queryParams" ref="queryRef" :inline="true">
        <el-form-item label="模板类型：">
          <el-cascader style="width: 340px" v-model="classifyIdsList" :props="{ multiple: true }" :options="classifyList"
            collapse-tags filterable collapse-tags-tooltip />
        </el-form-item>
        <el-form-item label="模板名称：">
          <el-select v-model="templateIdsList" clearable filterable style="width: 280px" @focus="getTemplate" multiple
            collapse-tags collapse-tags-tooltip placeholder="请选择模板名称">
            <el-option v-for="(item, index) in templateList" :key="index" :label="item.info" :value="item.code" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="mt10 mb10 button-container">
      <div class="left-buttons">
        <el-button type="primary" v-hasPermi="['docsManagement:template:add']" plain @click="addTemplate()">创建模板</el-button>
        <!-- <el-button type="primary" v-hasPermi="['docsManagement:template:import']" plain @click="ImportTemplate()">导入PDF模板</el-button> -->
      </div>
      <div class="right-buttons">
        <el-button type="primary" v-hasPermi="['docsManagement:template:typeAndParamSettings']" plain @click="typeAndParamSettings()">类型与参数设置</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="编号" align="center" prop="templateCode" show-overflow-tooltip />
      <el-table-column label="模板类型" align="center" prop="classifyLabel" show-overflow-tooltip />
      <el-table-column label="模板名称" align="center" prop="templateName" show-overflow-tooltip />
      <el-table-column label="创建人" align="center" prop="createBy" show-overflow-tooltip />
      <el-table-column label="创建时间" align="center" prop="createTime" />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <span v-if="scope.row.status == 0" class="blue">启用中</span>
          <span v-else class="red">禁止中</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button type="text" link v-hasPermi="['docsManagement:template:details']"
            @click="templateDetails(scope.row)">详情</el-button>
          <el-button type="text" link v-hasPermi="['docsManagement:template:edit']" @click="addTemplate(scope.row)">编辑</el-button>
          <el-button v-if="scope.row.status == 0" type="text" link @click="setStatus(scope.row)"
            v-hasPermi="['docsManagement:template:close']">禁用</el-button>
          <el-button v-else type="text" link @click="setStatus(scope.row)"
            v-hasPermi="['docsManagement:template:open']">启用</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
    <!-- 详情 -->
    <templateDetailsBox ref="templateDetailsBoxRef" />
    <!-- 类型与参数设置抽屉 -->
    <typeAndParamDrawer ref="typeAndParamDrawerRef" />
  </div>
</template>

<script setup name="DocsManagement-template">
import {
  getClassifyList,
  getTemplateList,
  editStatus,
  getOpenOptions,
} from "@/api/docsManagement/templates";
import templateDetailsBox from "./page/templateDetails";
import typeAndParamDrawer from "./drawer/typeAndParamDrawer";
//全局变量
const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);
//多选数据
const classifyList = ref([]);
const classifyIdsList = ref([]);
const templateList = ref([]);
const templateIdsList = ref([]);
const createByList = ref([]);
const createByIdsList = ref([]);
//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    templateIds: undefined,
    createByIds: undefined,
    classifyIds: undefined,
  },
});
const { queryParams } = toRefs(data);
//多选字段
const checkMoreList = ref(["templateIds", "createByIds"]);
const checkMoreName = ref([templateIdsList, createByIdsList]);
//数据参数
const dataList = ref([]);
const total = ref(0);
//获取列表
function getList() {
  queryParams.value.classifyIds;
  let formatterIdsList = classifyIdsList.value.map((item) => {
    let text = item.toString().replace(",", "/");
    return text;
  });
  queryParams.value.classifyIds = formatterIdsList.toString();
  checkMoreList.value.forEach((item, index) => {
    queryParams.value[item] =
      checkMoreName.value[index].value.length === 0
        ? undefined
        : checkMoreName.value[index].value.toString();
  });
  loading.value = true;
  getTemplateList(queryParams.value)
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

//获取分类数据
function getClassify() {
  classifyList.value = [];
  getClassifyList().then((res) => {
    classifyList.value = res.data;
  });
}
getClassify();

//获取模板数据
function getTemplate() {
  getOpenOptions().then((res) => {
    templateList.value = res.data;
  });
}
getTemplate();

//获取创建人数据
// function getCreateBys() {
//   getUserOption().then((res) => {
//     createByList.value = res.data;
//   });
// }
// getCreateBys();

/** 多选框选中数据 */
function addTemplate(row) {
  if (row) {
    router.push(`/docsManagement-template/editTemplate/${row.id}`);
  } else {
    router.push("/docsManagement-template/addTemplate");
  }
}

// 导入模板
function ImportTemplate() {
  router.push({ path: "/docsManagement-template/addTemplate", query: { isCompress: true } });
}

// 类型与参数设置
function typeAndParamSettings() {
  proxy.$refs["typeAndParamDrawerRef"].openDrawer();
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
    createByIds: undefined,
    classifyIds: undefined,
  };
  templateIdsList.value = [];
  createByIdsList.value = [];
  classifyIdsList.value = [];
  getList();
}

//停用
function setStatus(row) {
  let req = { status: row.status == 0 ? 1 : 0, id: row.id };
  const content = `是否确认${row.status == 0 ? "启用" : "停用"}？此操作将${row.status == 0 ? "启用" : "停用"}该模板，是否确认？`
  proxy.$modal.confirm(content).then(() => {
    editStatus(req).then((res) => {
      getList();
    })
  }).finally(() => getList())
}

//模板详情
function templateDetails(row) {
  proxy.$refs["templateDetailsBoxRef"].opendialog(row);
}
</script>
<style lang="scss" scoped>
:deep(.el-cascader .el-cascader__tags) {
  left: -3px !important;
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

.button-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.left-buttons {
  display: flex;
  gap: 10px;
}

.right-buttons {
  display: flex;
  gap: 10px;
}
</style>
