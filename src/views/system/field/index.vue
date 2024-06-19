<template>
  <div class="app-container">
    <el-row class="mt10 mb8">
      <el-button type="primary" plain icon="Plus" v-if="checkPermi(['system:field:add'])"
        @click="addField()">新增内容</el-button>
    </el-row>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="ID" prop="dictId" key="dictId" align="center" />
      <el-table-column label="分类" prop="fieldClassify" key="fieldClassify" align="classify" />
      <el-table-column label="类型" prop="fieldType" key="fieldType" align="center" />
      <el-table-column label="是否必填" prop="isDefault" key="isDefault" align="center">
        <template #default="{ row }">
          {{ row.isDefault == "Y" ? '是' : "否" }}
        </template>
      </el-table-column>
      <el-table-column label="字段名称" prop="dictName" key="dictName" align="center" />
      <el-table-column label="参数字典" prop="dictType" key="dictType" align="center">
        <template #default="{ row }">
          <el-button v-if="row.configStatus == 0" type="primary" link plain @click="toDictPage(row)">
            {{ row.dictType }}
          </el-button>
          <span v-else>{{ row.dictType }}</span>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remark" key="remark" align="center" show-overflow-tooltip />
      <el-table-column label="创建时间" prop="createTime" key="createTime" align="center" />
      <el-table-column label="状态" prop="status" key="status" align="center">
        <template #default="{ row }">
          <!-- <el-switch
            class="myswitch"
            v-model="row.status"
            active-color="#2ECC71"
            active-value="0"
            inactive-value="1"
            active-text="开"
            inactive-text="关"
            @change="stateChange(row)"
          ></el-switch> -->
          <span>{{ row.status == 0 ? "开启" : "关闭" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button type="primary" v-if="checkPermi(['system:field:edit'])" link
            @click="addField(scope.row)">修改</el-button>
          <el-button type="primary" v-if="checkPermi(['system:field:delete'])" link
            @click="delDate(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <!-- 新增字段 -->
    <addFieldVue ref="addFieldVueRef" @getList="getList" />
  </div>
</template>

<script setup name="Field">
import { checkPermi } from "@/utils/permission";
import { getFieldList, removeField } from "@/api/system/field";
import addFieldVue from "./dialog/addField"
const { proxy } = getCurrentInstance();
const router = useRouter();
//表格属性
const loading = ref(false);
const total = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
  },
});
const { queryParams } = toRefs(data);
//表格数据
const dataList = ref([]);

//查询参数
function getList() {
  loading.value = true;
  getFieldList(queryParams.value)
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      dataList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();

//添加字段
function addField(row) {
  if (row) {
    let req = JSON.parse(JSON.stringify(row))
    proxy.$refs['addFieldVueRef'].opendialog(req)
  } else {
    proxy.$refs['addFieldVueRef'].opendialog()
  }
}

//删除阶段
function delDate(row) {
  let req = {
    id: row.dictId,
  };
  proxy.$modal
    .confirm("此操作将删除该阶段, 是否继续?")
    .then(function () {
      loading.value = true;
      return removeField(req);
    })
    .then(() => {
      getList(queryParams.value);
      proxy.$modal.msgSuccess("操作成功！");
    })
    .catch((err) => { loading.value = false; })
}


//跳转字典添加页面
function toDictPage(row) {
  router.push(`/system/dict-data/index/${row.dictId}`)
}

</script>

<style></style>
