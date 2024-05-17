<template>
  <div class="app-container">
    <el-form :model="queryParams" :inline="true" ref="queryRef">
      <el-form-item prop="approveName">
        <el-input v-show="false" />
        <el-input
          v-model="queryParams.approveName"
          clearable
          @keyup.enter="handleQuery"
          placeholder="审批名称"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="序号" width="50px" align="center">
        <template #default="{ $index }">
          {{ $index + 1 }}
        </template>
      </el-table-column>
      <el-table-column label="审批名称" prop="approveName" align="center" />
      <el-table-column label="更新时间" prop="updateTime" align="center" />
      <el-table-column label="创建人" prop="updateBy" align="center" />
      <el-table-column label="操作" align="center">
        <template #default="{ row }">
          <el-button type="primary" link v-hasPermi="['system:verify:edit']" @click="edit(row)">修改</el-button>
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

    <!-- 设置审批流程 -->
    <el-dialog :title="title" v-model="open" width="950px" append-to-body>
      <div class="dispostWin">
        <div class="item">
          <div class="icon">1</div>
          <div class="item-tit">发起人</div>
          <div class="item-content">所有人</div>
        </div>
        <div
          style="display: inline-block"
          v-for="(item, index) in form.procedures"
          :key="index"
        >
          <div class="item-line"></div>
          <div class="item">
            <div class="icon">{{ index + 2 }}</div>
            <div class="item-tit">{{ CNnumber[index] }}级审批</div>
            <div class="item-content">{{ item.userName || "请配置" }}</div>
          </div>
        </div>
      </div>

      <el-row :gutter="10" class="mb10 mt10">
        <el-col :span="2">
          <el-button
            v-if="approveCode != 0"
            :disabled="form.procedures.length > 5"
            type="primary"
            plain
            icon="Plus"
            @click="add"
            >新增</el-button
          >
        </el-col>
      </el-row>

      <el-form :model="form" :rules="rules" ref="formRef">
        <el-table :data="form.procedures">
          <el-table-column label="步骤" width="55px" align="center">
            <template #default="{ $index }">
              {{ $index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="审批角色">
            <template #default="{ row, $index }">
              <el-form-item :prop="`procedures.${$index}.roleId`" :rules="rules.roleId">
                <el-select
                  v-model="row.roleId"
                  class="tupot-select"
                  @change="roleChange(row.roleId, $index, true)"
                  :disabled="$index === 0 && !unpassCollect.includes(row.approveCode)"
                >
                  <template v-for="item in verifyroles" :key="item.code">
                    <el-option
                      v-show="
                        item.code != -1
                      "
                      :label="item.info"
                      :value="item.code"
                    ></el-option>
                  </template>
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="审批人">
            <template #default="{ row, $index }">
              <el-form-item :prop="`procedures.${$index}.userId`" :rules="rules.userId">
                <el-select
                  v-model="row.userId"
                  @visible-change="(val) => openapproval(val, row.roleId, $index, val)"
                  @change="approvalChange(row.userId, $index)"
                  class="tupot-select"
                  :disabled="!row.roleId || $index === 0 && !unpassCollect.includes(row.approveCode)"
                  :loading="selectLoading"
                >
                  <el-option
                    v-for="item in row.verifymans"
                    :key="item.code"
                    :label="item.info"
                    :value="item.code"
                    :disabled="item.disabled"
                  ></el-option>
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="{ row, $index }">
              <el-button
                type="primary"
                link
                :disabled="$index === 0 || $index === 1 && !unpassCollect.includes(row.approveCode)"
                @click="moveUp($index)"
                >上移</el-button
              >
              <el-button
                type="primary"
                link
                :disabled="$index == 0 && !unpassCollect.includes(row.approveCode) || $index == form.procedures.length - 1"
                @click="moveDown($index)"
                >下移</el-button
              >
              <el-button
                type="primary"
                link
                @click="remove(row, $index)"
                :disabled="$index === 0 && !unpassCollect.includes(row.approveCode) || $index === 0"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            :loading="subloading"
            :disabled="form.procedures.length <= 1  && !unpassCollect.includes(approveCode) || form.procedures.length <= 0 && unpassCollect.includes(approveCode)"
            @click="submit"
            >确 定</el-button
          >
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Verify">
import { listapprove, getProcedures, editProcedure } from "@/api/system/verify";
import { getMyRoleOptions } from "@/api/system/role";
import { userOptions } from "@/api/system/user";
const { proxy } = getCurrentInstance();

const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    approveName: undefined,
  },
  form: {
    procedures: [],
  },
  rules: {
    roleId: [{ required: true, message: "请选择审批角色", trigger: "blur" }],
    userId: [{ required: true, message: "请选择审批人", trigger: "blur" }],
  },
});
const { queryParams, form, rules } = toRefs(data);

const title = ref("");
const open = ref(false);
const subloading = ref(false);
const verifyroles = ref([]); //审批角色下拉
const verifymans = ref([]); //审批人下拉
const selectLoading = ref(false);
const deleteds = ref([]); //被删除的步骤
const approveCode = ref(); //审批类型
//级数
const CNnumber = ["一", "二", "三", "四", "五", "六", "七"];
//不通过催收端审批
const unpassCollect = ref([6,10])

//获取列表
function getList() {
  loading.value = true;
  listapprove(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//新增审批流程
function add() {
  const obj = { roleId: "", userId: "" };
  form.value.procedures.push(obj);
}
//修改
function edit(row) {
  approveCode.value = row.approveCode;
  Promise.all([getMyRoleOptions(), userOptions(), getProcedures(row.approveCode)]).then(
    (res) => {
      verifyroles.value = res[0].data;
      verifymans.value = res[1].data;
      form.value.procedures = res[2].rows;
      form.value.procedures.map((item) => {
        item.verifymans = res[1].data;
        item.roleId = String(item.roleId);
        item.userId = String(item.userId);
      });
      let userIdList = form.value.procedures.map(item =>item.userId);
      form.value.procedures.forEach((item,index) =>{
        item.verifymans.forEach((v,h) =>{
          if(userIdList.includes(v.code)){
            v.disabled = true;
          }
        })
      })
      open.value = true;
    }
  );
}

//删除审批流程
function remove(row, index) {
  if (row.id) {
    deleteds.value.push(row);
  }
  form.value.procedures.splice(index, 1);
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryForm");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    approveName: undefined,
  };
  getList();
}

//选择角色
function roleChange(roleId, index, isRoleChange) {
  if (isRoleChange) {
    form.value.procedures[index].userId = undefined;
  }
  selectLoading.value = true;
  userOptions({ roleId: roleId || undefined })
    .then((res) => {
      verifymans.value = res.data;
      form.value.procedures[index].verifymans = res.data;
      let userIdList = form.value.procedures.map(item =>item.userId);
      // //添加选择角色禁用
      form.value.procedures?.forEach((item,index) =>{
        item.verifymans?.forEach((v,h) =>{
          if(userIdList.includes(v.code)){
            v.disabled = true;
          }
        })
      })
    })
    .catch(() => {
      form.value.procedures[index].verifymans = [];
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

//显示审批人下拉
function openapproval(val, roleId, index) {
  if (!val) return;
  roleChange(roleId, index);
}

//获取审批人
function approvalChange(userId, index) {
  for (let i = 0; i < verifymans.value.length; i++) {
    const item = verifymans.value[i];
    if (item.code == userId) {
      form.value.procedures[index].userName = item.info;
      item.disabled = true;
    }
  }
}

//上移
function moveUp(index) {
  let upData = form.value.procedures[index - 1];
  form.value.procedures.splice(index - 1, 1);
  form.value.procedures.splice(index, 0, upData);
}

//下移
function moveDown(index) {
  let downData = form.value.procedures[index + 1];
  form.value.procedures.splice(index + 1, 1);
  form.value.procedures.splice(index, 0, downData);
}

//提交
function submit() {
  subloading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      let req_form = JSON.parse(JSON.stringify(form.value));
      if (deleteds.value.length) {
        //删除的id集合
        req_form.deleteds = deleteds.value;
      }
      req_form.procedures.map((item, index) => {
        item.sort = index + 1;
        item.approveCode = approveCode.value;
        delete item.verifymans;
        delete item.userName;
      });
      editProcedure(req_form)
        .then((res) => {
          proxy.$modal.msgSuccess("设置成功！");
          getList();
          cancel();
        })
        .finally(() => {
          subloading.value = false;
        });
    } else {
      subloading.value = false;
    }
  });
}

//取消配置
function cancel() {
  proxy.resetForm("formRef");
  open.value = false;
  form.value = {
    procedures: [],
  };
}
</script>

<style lang="scss" scoped>
.dispostWin {
  width: 100%;
  text-align: center;
  overflow: hidden;
}

.dispostWin .item {
  line-height: 20px;
  display: inline-block;
}

.dispostWin .item .icon {
  margin: 0 auto 10px;
  width: 30px;
  color: #ffffff;
  text-align: center;
  line-height: 30px;
  border-radius: 50%;
  background: var(--theme);
}

.item-tit {
  color: #3f3f3f;
  font-size: 14px;
}
.item-content {
  font-size: 12px;
  color: var(--theme);
}
.dispostWin .item-line {
  margin-bottom: 60px;
  display: inline-block;
  width: 100px;
  height: 1px;
  background: #e8e8e8;
}
:deep(.el-popper .el-select-dropdown__wrap){
  max-height: 180px;
  height: 180px;
}
</style>
<style>
.el-select-dropdown__wrap{
  max-height: 180px;
}
</style>

