<template>
  <div>
    <div v-if="commissionList?.length > 0" class="commission-date-hint mb10 ml10">
      <el-icon>
        <Warning />
      </el-icon>
      <span>
        请选择左侧的机构名称设置结佣日，系统将会按照结佣日获取上个自然月整月的回款信息生成佣金结算表！
      </span>
    </div>
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container ml10 mb10">
          <el-icon>
            <HomeFilled />
          </el-icon>&nbsp;
          <span>机构</span>
        </div>
        <div class="head-container">
          <el-tree v-loading="loading" :data="assetsOptions" :props="{ label: 'cname', children: 'creates' }"
            :expand-on-click-node="false" node-key="id" ref="assetsTreeRef" default-expand-all check-on-click-node
            show-checkbox @check="nodeCheck">
            <template #default="{ node }">
              <el-tooltip effect="light" :content="node.label" placement="right-start">
                <div class="el-tree-node__label">{{ node.label }}</div>
              </el-tooltip>
            </template>
          </el-tree>
        </div>
      </el-col>
      <!-- 左侧转让方树结构 End -->
      <el-col :span="20" :xs="24">
        <div v-if="commissionList?.length == 0" class="commission-date-hint hint mb10">
          <el-icon>
            <Warning />
          </el-icon>
          <span>
            请选择左侧的机构名称设置结佣日，系统将会按照结佣日获取上个自然月整月的回款信息生成佣金结算表！
          </span>
        </div>
        <div v-else class="commission-date-data">
          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button type="primary" v-hasPermi="['finance:settlementSetting:commissionDate:batchSetting',]"
                :loading="subloading" :disabled="teamIdList.length == 0" @click="handleSetting('批量设置')">
                批量设置
              </el-button>
            </el-col>
          </el-row>
          <el-table v-loading="loading" :data="assetsList" ref="multipleTableRef"
            @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" />
            <el-table-column label="机构名称" prop="cname" key="cname" align="center" />
            <el-table-column label="登录账号" prop="account" key="account" align="center" />
            <el-table-column label="合作状态" prop="cooperation" key="cooperation" align="center">
              <template #default="{ row }">
                {{ cooperationStatus(row.cooperation) }}
              </template>
            </el-table-column>
            <el-table-column label="结佣日/每月" prop="settlementDay" key="settlementDay" align="center" />
            <el-table-column label="操作记录" prop="caseTotalMoney" key="caseTotalMoney" align="center">
              <template #default="{ row, $index }">
                <el-popover placement="bottom" :width="700" :ref="`popover-${$index}`" trigger="click">
                  <template #reference>
                    <el-button type="text" :loading="subloading" :disabled="row.rateButton == 1"
                      v-if="checkPermi(['finance:settlementSetting:commissionDate:optRecord',])"
                      @click="showPopover(row)">查看</el-button>
                  </template>
                  <el-table :data="gridData">
                    <el-table-column prop="createTime" label="变更时间" align="center" width="200" />
                    <el-table-column prop="beforeChange" label="变更前账单日" align="center">
                      <template #default="{ row }">
                        {{ row?.beforeChange ? `${row?.beforeChange}日` : '--' }}
                      </template>
                    </el-table-column>
                    <el-table-column prop="afterChange" label="变更后账单日" align="center">
                      <template #default="{ row }">
                        {{ row?.afterChange ? `${row?.afterChange}日` : '--' }}
                      </template>
                    </el-table-column>
                    <el-table-column prop="createBy" label="变更人" align="center" />
                    <el-table-column prop="remarks" label="备注" align="center">
                      <template #default="{ row }">
                        <Tooltip :content="row?.remarks" :length="10" />
                      </template>
                    </el-table-column>
                  </el-table>
                </el-popover>
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="{ row }">
                <el-button type="text" v-hasPermi="['finance:settlementSetting:commissionDate:setting',]"
                  :loading="subloading" @click="handleSetting('设置', row.id)"> 设置 </el-button>
              </template>
            </el-table-column>
          </el-table>
          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
      </el-col>
    </el-row>
    <CommissionDateSetting ref="CommissionDateSettingRef" />
  </div>
</template>

<script setup>
import { updateTeam, getTeam, getTeamById, getSettlementRecord } from "@/api/finance/rateSetting";
import { organizationList } from "@/api/analyse/business.js";
import { checkPermi } from "@/utils/permission";
import CommissionDateSetting from "../dialog/commissionDateSetting.vue";


const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance();

const teamIdList = ref([]);
const assetsOptions = ref([]);

const settingForm = ref();
// 选中的结佣机构
const commissionList = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const subloading = ref(false);
const total = ref(0);

const loading = ref(false);
const assetsList = ref([]);
const gridData = ref([]);

//获取产品列表
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.teamIdList = req.teamIdList.join(",");
  getTeam(req).then((res) => {
    assetsList.value = res.rows || [];
    total.value = res.total || 0;
  }).finally(() => loading.value = false);
}

// 选择机构批次
function handleSelectionChange(selection) {
  teamIdList.value = selection.map((item) => item.id);
}

// 选择机构
function nodeCheck(data, node) {
  commissionList.value = node.checkedKeys.filter((item) => item);
  queryParams.value.teamIdList = node.checkedKeys.filter((item) => item);
  getList();
}


//获取下拉树
function getTreeselect() {
  organizationList().then((res) => {
    assetsOptions.value = res.data;
  });
}

//弹窗
function handleSetting(title, id) {
  const data = { title, id, teamIdList: id ? [id] : teamIdList.value }
  proxy.$refs['CommissionDateSettingRef'].openDialog(data)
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
  const query = { teamId: row.id, path: route.path }
  router.push({ path: "/finance/settlement-setting/settlementDayRecord", query });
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
  white-space: nowrap;
  /* 确保文本在一行内显示 */
  overflow: hidden;
  /* 隐藏溢出的内容 */
  text-overflow: ellipsis;
  /* 使用省略号表示文本溢出 */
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