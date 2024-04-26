<template>
  <div>
    <div v-if="commissionList?.length > 0" class="commission-date-hint mb10 ml10" >
      <el-icon><Warning /></el-icon>
      <span>
        请选择左侧的机构名称设置结佣日，系统将会按照结佣日获取上个自然月整月的回款信息生成佣金结算表！
      </span>
    </div>
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container ml10 mb10">
          <el-icon><HomeFilled /></el-icon>&nbsp;
          <span>机构</span>
        </div>
        <div class="head-container">
          <el-tree
            v-loading="loading"
            :data="assetsOptions"
            :props="{ label: 'cname', children: 'creates' }"
            :expand-on-click-node="false"
            node-key="id"
            ref="assetsTreeRef"
            default-expand-all
            check-on-click-node
            show-checkbox
            @check="nodeCheck"
          />
        </div>
      </el-col>
      <!-- 左侧转让方树结构 End -->
      <el-col :span="20" :xs="24">
        <div v-if="commissionList?.length == 0" class="commission-date-hint hint mb10" >
          <el-icon><Warning /></el-icon>
          <span>
            请选择左侧的机构名称设置结佣日，系统将会按照结佣日获取上个自然月整月的回款信息生成佣金结算表！
          </span>
        </div>
        <div v-else class="commission-date-data">
          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button type="primary" v-hasPermi="[ 'finance:settlementSetting:commissionDate:batchSetting', ]" :loading="subloading" :disabled="settingForm.teamIdList.length == 0" @click="handleSetting('批量设置')" >
                批量设置
              </el-button>
            </el-col>
          </el-row>
          <el-table v-loading="loading" :data="assetsList" ref="multipleTableRef" @selection-change="handleSelectionChange" >
            <el-table-column type="selection" width="55" />
            <el-table-column label="机构名称" prop="cname" key="cname" align="center" />
            <el-table-column label="登录账号" prop="account" key="account" align="center" />
            <el-table-column label="合作状态" prop="cooperation" key="cooperation" align="center" >
              <template #default="scope">
                {{ cooperationStatus(scope.row.cooperation) }}
              </template>
            </el-table-column>
            <el-table-column label="结佣日/每月" prop="settlementDay" key="settlementDay" align="center" />
            <el-table-column label="操作记录" prop="caseTotalMoney" key="caseTotalMoney" align="center" >
              <template #default="scope">
                <el-popover placement="bottom" :width="700" :ref="`popover-${scope.$index}`" trigger="click">
                  <template #reference>
                    <el-button type="text" :loading="subloading" :disabled=" scope.row.rateButton == 1" v-if="checkPermi([ 'finance:settlementSetting:commissionDate:optRecord', ])" @click="showPopover(scope.row)" >查看</el-button >
                    <span v-else>--</span>
                  </template>
                  <el-table :data="gridData">
                    <el-table-column prop="createTime" label="变更时间" align="center" width="200" />
                    <el-table-column prop="beforeChange" label="变更前账单日" align="center">
                      <template #default="scope">
                        {{scope.row?.beforeChange ? `${scope.row?.beforeChange}日` : '--'}}
                      </template>
                    </el-table-column>
                    <el-table-column prop="afterChange" label="变更后账单日" align="center">
                      <template #default="scope">
                        {{scope.row?.afterChange ? `${scope.row?.afterChange}日` : '--'}}
                      </template>
                    </el-table-column>
                    <el-table-column prop="createBy" label="变更人" align="center" />
                    <el-table-column prop="remarks" label="备注" align="center">
                      <template #default="scope">
                        <Tooltip :content="scope.row?.remarks" :length="10" />
                      </template>
                    </el-table-column>
                  </el-table>
                </el-popover>
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="{ row }">
                <el-button type="text" v-hasPermi="[ 'finance:settlementSetting:commissionDate:setting', ]" :loading="subloading" @click="handleSetting('设置', row.id)" > 设置 </el-button>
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
      </el-col>
    </el-row>

    <!-- 设置/批量设置/编辑 -->
    <el-dialog :title="title" width="550px" @close="cancel" v-model="open">
      <el-form :model="settingForm" :rules="rules" ref="settingRef" label-position="right" label-width="150px" >
        <el-form-item label="结佣日" prop="settlementDay">
          <el-input v-model="settingForm.settlementDay" placeholder="请输入结佣日" style="width: 320px" />
          &nbsp;&nbsp;日
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input type="textarea" v-model="settingForm.remarks" placeholder="请输入内容" :maxlength="300" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer text-center">
          <el-button type="primary" :loading="subloading" @click="submitForm"> 提交 </el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
  
<script setup>
import {updateTeam, getTeam, getTeamById, getSettlementRecord} from "@/api/finance/rateSetting";
import { organizationList } from "@/api/analyse/business.js";
import { checkPermi } from "@/utils/permission";

const router = useRouter();
const { proxy } = getCurrentInstance();

const assetsOptions = ref([]);

const settingForm = ref({
  settlementDay: undefined,
  teamIdList: [],
});
// 选中的结佣机构
const commissionList = ref([]);
const data = reactive({
  rules: {
    settlementDay: [
      { required: true, message: "请输入结佣日", trigger: "blur" },
      {
        pattern: /^[1-9]$|^[1-2][0-8]$|^(19)$/,
        message: "请输入 1 ~ 28",
        trigger: "blur",
      },
    ],
  },
  queryParams: {
    teamIdList: undefined,
    pageNum: 1,
    pageSize: 10,
  },
});
const subloading = ref(false);
const title = ref("");
const total = ref(0);
const open = ref(false);

const { rules, queryParams } = toRefs(data);

const loading = ref(false);
const assetsList = ref([]);
const gridData = ref([]);

//获取产品列表
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.teamIdList = req.teamIdList.join(",");
  getTeam(req)
    .then((res) => {
      loading.value = false;
      assetsList.value = res.rows || [];
      total.value = res.total || 0;
    })
    .catch(() => {
      loading.value = false;
    });
}

// 选择机构批次
function handleSelectionChange(selection) {
  settingForm.value.teamIdList = selection.map((item) => item.id);
}

// 选择机构
function nodeCheck(data, node) {
  commissionList.value = node.checkedKeys.filter((item) => item);
  queryParams.value.teamIdList = node.checkedKeys.filter((item) => item);
  getList();
}

// 跳转操作记录
function toOperatingRecord(teamId) {
  // router.push({path: "/finance/settlement-setting/settlementDayRecord/" + teamId,});
  proxy.$refs["settlementDayRecordRef"].opendialog(teamId)
}

// 添加/修改转让方提交按钮
function submitForm() {
  proxy.$refs["settingRef"].validate((valid) => {
    if (valid) {
      subloading.value = true;
      const req = JSON.parse(JSON.stringify(settingForm.value));
      updateTeam(req)
        .then(() => {
          proxy.$modal.msgSuccess("设置成功！");
          getList();
          cancel();
        })
        .catch((err) => {
          console.log(err);
          getList();
          cancel();
          proxy.$modal.msgError(err.msg);
        });
    }
  });
}

//重置表单
function reset() {
  proxy.resetForm("settingRef");
  settingForm.value = {
    ...settingForm.value,
    settlementDay: undefined,
    remarks: undefined,
  };
}

//取消按钮
function cancel() {
  open.value = false;
  subloading.value = false;
  reset();
}

//获取下拉树
function getTreeselect() {
  organizationList().then((res) => {
    assetsOptions.value = res.data;
  });
}

//弹窗
function handleSetting(value, id) {
  title.value = value;
  open.value = true;
  if (id) {
    settingForm.value.teamIdList = [id];
    getTeamById({ id }).then((res) => {
      settingForm.value.settlementDay = res.data.settlementDay;
      settingForm.value.remarks = res.data.remarks;
    });
  }
}

//下载导入模板
function downTplFile(row) {
  proxy.download(
    "caseManage/asset/product/downloadTemplate",
    { id: row.id },
    `tpl_${row.name}.xlsx`
  );
}

getTreeselect();

// 合作状态
function cooperationStatus(status) {
  return ["合作中", "暂停合作", "合作关闭"][status];
}

//气泡框展示
function showPopover(row) {
  let req = {
    teamId: row.id
  };
  getSettlementRecord(req).then((res) => {
    gridData.value = res.rows || [];
  });
}

</script>
  
<style lang="scss" scoped>
.commission-date-hint {
  color: #b8741a;
  display: flex;
  align-items: center;
  span {
    margin-left: 3px;
  }
}
.hint {
  margin: 50px;
}
.home-style {
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
}
.custom-tree-node {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  :deep(.el-button + .el-button) {
    margin-left: 4px;
  }
}
.el-tree-node__label {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.payment-period {
  input {
    width: 120px !important;
  }
}
.explain {
  display: flex;
  color: #aa1628;
  .explain-left {
    width: 160px;
    text-align: right;
  }
}
</style>
  