<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
    >
      <el-form-item label="字典名称" prop="dictType">
        <el-select v-model="queryParams.dictType">
          <el-option
            v-for="item in typeOptions"
            :key="item.dictId"
            :label="item.dictName"
            :value="item.dictType"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="字典标签" prop="dictLabel">
        <el-input
          v-model="queryParams.dictLabel"
          placeholder="请输入字典标签"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="数据状态" clearable>
          <el-option
            v-for="dict in sys_normal_disable"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="add"
          v-hasPermi="['system:dict:add']"
          >新增</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single || loading"
          @click="edit"
          v-hasPermi="['system:dict:edit']"
          >修改</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple || loading"
          @click="remove"
          v-hasPermi="['system:dict:remove']"
          >删除</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['system:dict:export']"
          >导出</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Close" @click="handleClose">关闭</el-button>
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="dataList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="字典编码" align="center" prop="dictCode" />
      <el-table-column label="字典标签" align="center" prop="dictLabel">
        <template #default="{ row }">
          <span v-if="row.listClass == '' || row.listClass == 'default'">{{
            row.dictLabel
          }}</span>
          <el-tag v-else :type="row.listClass == 'primary' ? '' : row.listClass">{{
            row.dictLabel
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="字典键值" align="center" prop="dictValue" />
      <el-table-column label="字典排序" align="center" prop="dictSort" />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="{ row }">
          <dict-tag :options="sys_normal_disable" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark">
        <template #default="{ row }">
          <Tooltip :content="row.remark" :length="10" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="{ row }">
          <span>{{ parseTime(row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        width="150"
        class-name="small-padding fixed-width"
      >
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            icon="Edit"
            @click="edit(row)"
            v-hasPermi="['system:dict:edit']"
            >修改</el-button
          >
          <el-button
            type="primary"
            link
            icon="Delete"
            @click="remove(row)"
            v-hasPermi="['system:dict:remove']"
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

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="dataRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="字典类型">
          <el-input v-model="form.dictType" :disabled="true" />
        </el-form-item>
        <el-form-item label="数据标签" prop="dictLabel">
          <el-input v-model="form.dictLabel" placeholder="请输入数据标签" />
        </el-form-item>
        <el-form-item label="数据键值" prop="dictValue">
          <el-select
            v-if="form.dictType == 'model_variables'"
            v-model="form.dictValue"
            style="width: 240px"
            clearable
            filterable
            placeholder="请选择模板类型"
          >
            <el-option
              v-for="item in classifyList"
              :key="item.label"
              :label="item.label"
              :value="item.label"
            />
          </el-select>
          <el-input v-else v-model="form.dictValue" placeholder="请输入数据键值" />
        </el-form-item>
        <el-form-item label="样式属性" prop="cssClass">
          <el-input v-model="form.cssClass" placeholder="请输入样式属性" />
        </el-form-item>
        <el-form-item label="显示排序" prop="dictSort">
          <el-input-number v-model="form.dictSort" controls-position="right" :min="0" />
        </el-form-item>
        <el-form-item label="回显样式" prop="listClass">
          <el-select v-model="form.listClass">
            <el-option
              v-for="item in listClassOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in sys_normal_disable"
              :key="dict.value"
              :label="dict.value"
              >{{ dict.label }}</el-radio
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item
          class="el-form-item__content_tags"
          label="添加标签"
          v-if="defaultDictType == 'sys_flow_status'"
        >
          <div
            class="dict-tag-list"
            v-for="(item, index) in tags"
            :key="index"
            @dblclick="editTag(index, $event)"
          >
            <el-input
              :ref="'tagInputRef' + index"
              class="ml5"
              v-show="editIndex === index"
              v-model="tags[index]"
              @blur="saveInput"
              size="small"
            />
            <el-tag v-show="editIndex !== index" class="ml5" effect="plain" closable>
              {{ item }}
            </el-tag>
          </div>
          <el-input
            v-if="inputVisible"
            class="ml5 mb5"
            ref="InputRef"
            v-model="inputValue"
            size="small"
            @keyup.enter="handleInputConfirm"
            @blur="handleInputConfirm"
            style="width: 100px"
          />
          <el-button v-else class="ml5 mb5" icon="Plus" size="small" @click="addInput">
            添加新标签
          </el-button>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入内容"
            show-word-limit
            maxlength="300"
            @blur="saveRemark"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Data">
import { listType, getType } from "@/api/system/dict/type";
import {
  listData,
  getData,
  delData,
  addData,
  updateData,
  getTemplateVariable,
} from "@/api/system/dict/data";

const { proxy } = getCurrentInstance();
const { sys_normal_disable } = proxy.useDict("sys_normal_disable");

const dataList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const defaultDictType = ref("");
const typeOptions = ref([]);
const route = useRoute();
// 数据标签回显样式
const listClassOptions = ref([
  { value: "default", label: "默认" },
  { value: "primary", label: "主要" },
  { value: "success", label: "成功" },
  { value: "info", label: "信息" },
  { value: "warning", label: "警告" },
  { value: "danger", label: "危险" },
]);
const classifyList = ref([]);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    dictName: undefined,
    dictType: undefined,
    status: undefined,
  },
  rules: {
    dictLabel: [{ required: true, message: "数据标签不能为空", trigger: "blur" }],
    dictSort: [{ required: true, message: "数据顺序不能为空", trigger: "blur" }],
  },
});

const tags = ref([]); //标签
const inputVisible = ref(false);
const inputValue = ref(undefined);
const editIndex = ref(undefined); //当前编辑标签

const { queryParams, form, rules } = toRefs(data);

/** 查询字典数据列表 */
function getList() {
  console.log("我走到了这里了");
  loading.value = true;
  listData(queryParams.value).then((response) => {
    dataList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function getTemVariable() {
  getTemplateVariable().then((response) => {
    classifyList.value = response.data;
    console.log(classifyList.value);
  });
}
getTemVariable();

/** 新增按钮操作 */
function add() {
  reset();
  open.value = true;
  title.value = "添加字典数据";
  form.value.dictType = queryParams.value.dictType;
}
//显示添加新标签输入框
function addInput() {
  inputVisible.value = true;
  nextTick(() => {
    proxy.$refs["InputRef"].focus();
  });
}

//添加新标签
function handleInputConfirm() {
  if (inputValue.value) {
    tags.value.push(inputValue.value);
    if (form.value.remark && form.value.remark != "") {
      form.value.remark += "\/" + inputValue.value;
    } else {
      form.value.remark = JSON.parse(JSON.stringify(inputValue.value));
    }
  }
  inputVisible.value = false;
  inputValue.value = undefined;
}
//双击编辑标签
function editTag(index) {
  let div_info = document.getElementsByClassName("dict-tag-list");
  let width = div_info[index].offsetWidth - 5;
  editIndex.value = index;
  nextTick(() => {
    proxy.$refs["tagInputRef" + index][0].input.style.width = width + "px";
    proxy.$refs["tagInputRef" + index][0].focus();
  });
}

/** 修改按钮操作 */
function edit(row) {
  reset();
  const dictCode = row.dictCode || ids.value;
  getData(dictCode).then((response) => {
    form.value = response.data;
    if (
      defaultDictType.value == "sys_flow_status" &&
      form.value.remark &&
      form.value.remark != ""
    ) {
      //跟进状态
      tags.value = form.value.remark.split("\/").filter((item) => item); //去除空字符串;
    }
    open.value = true;
    title.value = "修改字典数据";
  });
}
/** 删除按钮操作 */
function remove(row) {
  const dictCodes = row.dictCode || ids.value;
  proxy.$modal
    .confirm('是否确认删除字典编码为"' + dictCodes + '"的数据项？')
    .then(function () {
      loading.value = true;
      return delData(dictCodes);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    })
    .catch(() => {
      loading.value = false;
    });
}
/** 查询字典类型详细 */
function getTypes(dictId) {
  console.log(dictId, "dictId");
  getType(dictId).then((response) => {
    console.log("我走到了getType");
    queryParams.value.dictType = response.data.dictType;
    defaultDictType.value = response.data.dictType;
    getList();
  });
}

/** 查询字典类型列表 */
function getTypeList() {
  listType().then((response) => {
    typeOptions.value = response.rows;
  });
}
//暂存标签
function saveInput() {
  editIndex.value = undefined;
  form.value.remark = tags.value.join("\/");
}
//remark保存
function saveRemark() {
  let remark = form.value.remark;
  if (remark && remark != "") {
    let arr = remark.split("\/");
    tags.value = arr.filter((item) => item); //去除空字符串
  } else {
    tags.value = [];
  }
}
/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
}
/** 表单重置 */
function reset() {
  tags.value = [];
  form.value = {
    dictCode: undefined,
    dictLabel: undefined,
    labeldictValue: undefined,
    cssClass: undefined,
    listClass: "default",
    dictSort: 0,
    status: "0",
    remark: undefined,
  };
  proxy.resetForm("dataRef");
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}
/** 返回按钮操作 */
function handleClose() {
  const obj = { path: "/system/dict" };
  proxy.$tab.closeOpenPage(obj);
}
/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value.dictType = defaultDictType;
  handleQuery();
}

/** 多选框选中数据 */
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.dictCode);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}
/** 提交按钮 */
function submitForm() {
  proxy.$refs["dataRef"].validate((valid) => {
    if (valid) {
      if (form.value.dictCode != undefined) {
        updateData(form.value).then((response) => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addData(form.value).then((response) => {
          proxy.$modal.msgSuccess("新增成功");
          open.value = false;
          getList();
        });
      }
    }
  });
}
/** 导出按钮操作 */
function handleExport() {
  proxy.download(
    "system/dict/data/export",
    {
      ...queryParams.value,
    },
    `dict_data_${new Date().getTime()}.xlsx`
  );
}

getTypes(route.params && route.params.dictId);
getTypeList();
</script>

<style lang="scss" scoped>
.dict-tag-list {
  width: auto;
  display: inline-flex;
  cursor: pointer;
  margin-bottom: 5px;
}

:deep(.el-form-item__content_tags .el-form-item__content) {
  padding-top: 5px;
}
</style>
