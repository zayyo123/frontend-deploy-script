<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="96px"
      @submit.native.prevent
    >
      <el-form-item label="分案节点名称" prop="ruleName">
        <el-input
          v-model="queryParams.nodeName"
          clearable
          @keyup.enter="handleQuery"
          placeholder="请输入分案规则名称"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row class="mb8" :gutter="10">
      <el-button
        type="primary"
        plain
        @click="add(0)"
        v-if="checkPermi(['parameter:node:add'])"
        >新增分案节点</el-button
      >
    </el-row>
    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
      <el-table-column label="序号" align="center" :width="80">
        <template #default="scope">
          <span>{{
            Number((queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1)
          }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="节点名称"
        align="center"
        key="nodeName"
        prop="nodeName"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="分案类型"
        align="center"
        key="allocationType"
        prop="allocationType"
        :width="180"
        :formatter="allocationTypeFor"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="机构"
        align="center"
        key="teamNames"
        prop="teamNames"
        :width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="是否携带催记"
        align="center"
        key="bringDiary"
        prop="bringDiary"
        :width="180"
        :formatter="bringDiaryFor"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="是否携带智能催记"
        align="center"
        key="aiDringDiary"
        prop="aiDringDiary"
        :width="180"
        :formatter="aiDringDiaryFor"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="状态"
        align="center"
        key="isEnable"
        prop="isEnable"
        :width="180"
      >
        <template #default="{ row }">
          <el-button
            type="primary"
            v-if="checkPermi(['parameter:node:status'])"
            link
            @click="stateChange(row)"
            >{{ row.status == 0 ? "启用" : "关闭" }}</el-button
          >
          <span v-else></span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建人"
        align="center"
        key="createBy"
        prop="createBy"
        :width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="创建时间"
        align="center"
        key="createTime"
        prop="createTime"
        :width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row, $index }">
          <el-button
            type="primary"
            link
            @click="remove(row)"
            v-if="checkPermi(['parameter:node:remove'])"
            >删除</el-button
          >
          <el-button
            type="primary"
            link
            @click="add(1, row)"
            v-if="checkPermi(['parameter:node:edit'])"
            >编辑</el-button
          >
          <el-popover
            v-if="checkPermi(['parameter:node:editLog'])"
            placement="bottom"
            :width="700"
            :ref="`popover-${$index}`"
            title="修改历史"
            trigger="click"
          >
            <template #reference>
              <el-button type="primary" link @click="editLog(row)">修改记录</el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column
                label="修改日期"
                align="center"
                key="createTime"
                prop="createTime"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="操作"
                align="center"
                key="operate"
                prop="operate"
                :width="180"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="操作人"
                align="center"
                key="createBy"
                prop="createBy"
                :width="180"
                :show-overflow-tooltip="true"
              />
            </el-table>
            <pagination
              v-show="gridDataTotal > 0"
              :total="gridDataTotal"
              v-model:page="gradParams.pageNum"
              v-model:limit="gradParams.pageSize"
              @pagination="getGrid"
            />
          </el-popover>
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
    <!-- 新增决策节点 -->
    <addCaseNode ref="addCaseNodeRef" @getList="getList" />
  </div>
</template>

<script setup name="CaseNode">
import {
  selectNodeList,
  removeNode,
  editNodeStatus,
  selectListWithNodeDetail,
  selectListWithLog,
} from "@/api/workExamine/parameter";
import addCaseNode from "../dialog/addCaseNode.vue";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance();
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const gridData = ref([]);
const gridDataTotal = ref(0);
//请求参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    nodeName: undefined,
  },
});
const gradParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const { queryParams } = toRefs(data);
const keyStatus = ref(+new Date());

//获取列表
function getList() {
  loading.value = false;
  selectNodeList(queryParams.value)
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
function add(type, row) {
  let req = type == 1 ? JSON.parse(JSON.stringify(row)) : undefined;
  if (type == 1) {
    let reqData = {
      id: row.id,
    };
    selectListWithNodeDetail(reqData)
      .then((res) => {
        req.decisionNodeTeams = res.data?.decisionNodeTeams;
        proxy.$refs["addCaseNodeRef"].opendialog(type, req);
      })
      .catch((error) => {
        req.decisionNodeTeams = [];
      });
  } else {
    proxy.$refs["addCaseNodeRef"].opendialog(type, req);
  }
}

//删除签名
function remove(row) {
  let req = {
    id: row.id,
  };
  proxy.$modal
    .confirm("删除后相关信息将无法恢复，是否确定删除?")
    .then(function () {
      loading.value = true;
      return removeNode(req);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("操作成功！");
    })
    .catch((err) => {
      loading.value = false;
    });
}

//查询
function handleQuery() {
  getList();
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    nodeName: undefined,
  };
  getList();
}

// 设置状态
//状态修改
function stateChange(row) {
  loading.value = true;
  let req = {
    id: row.id,
    status: row.status == "0"? "1":"0",
  };
  editNodeStatus(req)
    .then((res) => {
      getList();
      proxy.$modal.msgSuccess("修改成功");
    })
    .catch(() => {
      getList();
      //   row.state = row.state === "0" ? "1" : "0";
    });
}
//分案类型枚举
function allocationTypeFor(row) {
  return ["", "按户数", "按金额", "按数量"][row.allocationType];
}

//是否携带催记枚举
function bringDiaryFor(row) {
  return ["是", "否"][row.bringDiary];
}

//是否智能执行携带催记枚举
function aiDringDiaryFor(row) {
  return ["是，只携带本机构历史催记", "否，携带所有机构的催记"][row.aiDringDiary];
}

//翻页
function getGrid() {
  let req = JSON.parse(JSON.stringify(gradParams.value));
  selectListWithLog(req)
    .then((res) => {
      gridData.value = res.rows;
      gridDataTotal.value = res.total;
    })
    .catch(() => {});
}

//修改记录
function editLog(row) {
  gradParams.value.id = row.id;
  getGrid();
}
</script>

<style lang="scss" scoped></style>
