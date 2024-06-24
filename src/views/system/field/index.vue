<template>
  <div class="app-container">
    <el-form :model="queryParams" inline>
      <el-form-item label="分类" prop="fieldClassify">
        <el-select v-model="queryParams.fieldClassify" style="width: 240px">
          <el-option :value="0" label="诉讼" />
          <el-option :value="1" label="保全" />
          <el-option :value="2" label="调解" />
        </el-select>
      </el-form-item>
      <el-form-item label="类型" prop="fieldType">
        <el-select v-model="queryParams.fieldType" style="width: 240px">
          <el-option
            v-for="item in seleteTypeData"
            :key="item.id"
            :value="item.id"
            :label="item.title"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="字段名称" prop="fieldName">
        <el-input
          v-model="queryParams.fieldName"
          style="width: 240px"
          placeholder="请输入字段名称"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchData">搜索</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row class="mt10 mb8">
      <el-button
        type="primary"
        plain
        icon="Plus"
        v-if="checkPermi(['system:field:add'])"
        @click="addField()"
        >新增内容</el-button
      >
    </el-row>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="ID" prop="dictId" key="dictId" align="center" />
      <el-table-column
        label="分类"
        prop="fieldClassify"
        key="fieldClassify"
        align="classify"
      />
      <el-table-column label="类型" prop="fieldType" key="fieldType" align="center" />
      <el-table-column label="是否必填" prop="isDefault" key="isDefault" align="center">
        <template #default="{ row }">
          {{ row.isDefault == "Y" ? "是" : "否" }}
        </template>
      </el-table-column>
      <el-table-column label="字段名称" prop="dictName" key="dictName" align="center" />
      <el-table-column label="参数字典" prop="dictType" key="dictType" align="center">
        <template #default="{ row }">
          <el-button
            v-if="row.configStatus == 0"
            type="primary"
            link
            plain
            @click="toDictPage(row)"
          >
            {{ row.dictType }}
          </el-button>
          <span v-else>{{ row.dictType }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="备注"
        prop="remark"
        key="remark"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        label="创建时间"
        prop="createTime"
        key="createTime"
        align="center"
      />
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
          <el-button
            type="primary"
            v-if="checkPermi(['system:field:edit'])"
            link
            @click="addField(scope.row)"
            >修改</el-button
          >
          <el-button
            type="primary"
            v-if="checkPermi(['system:field:delete'])"
            link
            @click="delDate(scope.row)"
            >删除</el-button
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

    <!-- 新增字段 -->
    <addFieldVue ref="addFieldVueRef" @getList="getList" />
  </div>
</template>

<script setup name="Field">
import { checkPermi } from "@/utils/permission";
import { getFieldList, removeField } from "@/api/system/field";
import addFieldVue from "./dialog/addField";
const { proxy } = getCurrentInstance();
const router = useRouter();
//表格属性
const loading = ref(false);
const total = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    fieldClassify: undefined,
    fieldType: undefined,
    fieldName: undefined,
  },
});
const { queryParams } = toRefs(data);
//表格数据
const dataList = ref([]);

const seleteTypeData = ref([
  { id: 0, title: "下拉框（单选）" },
  { id: 1, title: "下拉框（多选）" },
  { id: 2, title: "单选按钮" },
  { id: 3, title: "多选按钮" },
  { id: 4, title: "上传文件" },
  { id: 5, title: "选择日期" },
  { id: 6, title: "选择时间" },
]);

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

const resetSearch = () => {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    fieldClassify: undefined,
    fieldType: undefined,
    fieldName: undefined,
  };
};

const searchData = () => {};

//添加字段
function addField(row) {
  if (row) {
    let req = JSON.parse(JSON.stringify(row));
    proxy.$refs["addFieldVueRef"].opendialog(req);
  } else {
    proxy.$refs["addFieldVueRef"].opendialog();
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
    .catch((err) => {
      loading.value = false;
    });
}

//跳转字典添加页面
function toDictPage(row) {
  router.push(`/system/dict-data/index/${row.dictId}`);
}
</script>

<style></style>
