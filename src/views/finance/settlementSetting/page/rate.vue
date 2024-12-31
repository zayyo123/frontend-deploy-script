<template>
  <div>
    <div class="hint">
      <el-icon>
        <Warning />
      </el-icon>
      <span class="hint-content">
        请选择左侧的批次号设置费率，系统将会按照各机构的结佣日获取上个自然月整月的回款信息和费率生成佣金结算表！
      </span>
    </div>
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container">
          <div class="head-container-title">
            <svg-icon icon-class="redis" color="#ccc" />
            <span style="margin-left: 5px">项目</span>
          </div>
          <el-tree :data="organizationOptions" :props="{ label: 'ownName', children: 'batchNumList' }"
            :expand-on-click-node="false" v-loading="loading" node-key="batchNum" ref="assetsTreeRef" default-expand-all
            show-checkbox @check="nodeCheck">
            <template #default="{ node }">
              <el-tooltip effect="light" :content="node.label" placement="right-start">
                <div class="el-tree-node__label">{{ node.label }}</div>
              </el-tooltip>
            </template>
          </el-tree>
        </div>
      </el-col>
      <!-- 右侧转让方树结构 End -->
      <el-col :span="20" :xs="24" v-show="rateList?.length > 0">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" :loading="loading" :disabled="batchNumList.length == 0"
              v-hasPermi="['finance:settlementSetting:rate:batchSetting']" @click="handleSetting('批量设置')"> 批量设置
            </el-button>
          </el-col>
        </el-row>

        <el-table v-loading="loading" ref="multipleTableRef" @selection-change="handleSelectionChange" :data="rateList">
          <el-table-column type="selection" width="55" />
          <el-table-column label="批次号" prop="batchNum" key="batchNum" align="center" />
          <el-table-column label="案件数量" prop="number" key="number" align="center">
            <template #default="{ row }">
              {{ proxy.formatAmountWithComma(row.number || 0) }}
            </template>
          </el-table-column>
          <el-table-column label="费率" prop="rateSettingPojos" key="rateSettingPojos" align="center">
            <template #default="{ row, $index }">
              <div>
                <el-popover placement="bottom" :width="400" v-loading="loading" :ref="`popover-${$index}`"
                  trigger="click" @before-enter="beforeEnter(row.batchNum)">
                  <template #reference>
                    <el-button :loading="loading" :disabled="row.rateButton == 1" type="text"> 查看 </el-button>
                  </template>
                  <el-table v-loading="loading" :data="gridData.rateSettingPojos">
                    <el-table-column width="200" label="账期区间" align="center">
                      <template #default="{ row }">
                        <div> M {{ row.accountStart }} ≤ X &lt; M {{ row.accountEnd }}； </div>
                      </template>
                    </el-table-column>
                    <el-table-column width="200" prop="rate" label="费率" align="center">
                      <template #default="{ row }">
                        <div>{{ row.rate }}%</div>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-popover>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="备注" prop="remarks" key="remarks" align="center">
            <template #default="{ row }">
              <Tooltip :content="row.remarks" :length="10" />
            </template>
          </el-table-column>
          <el-table-column label="操作记录" align="center">
            <template #default="{ row }">
              <div>
                <el-button type="text"
                  :disabled="!checkPermi(['finance:settlementSetting:rate:optRecord']) || (!checkPermi(['finance:settlementSetting:rate:optRecord']) && row.rateButton == 1)"
                  :loading="loading" @click="queryRord(row.batchNum)">
                  查看
                </el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="{ row }">
              <el-button type="text" :loading="loading" v-if="checkPermi(['finance:settlementSetting:rate:setting'])"
                @click="handleSetting('设置', row.batchNum)">
                设置
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize" @pagination="getList" />
      </el-col>
    </el-row>

    <PeriodSetting ref="PeriodSettingRef" />
  </div>
</template>

<script setup>
import {
  getBatchNum,
  getCount,
  insertRateSetting,
} from "@/api/finance/rateSetting";

import { checkPermi } from "@/utils/permission";
import { transferorQuery } from "@/api/analyse/business.js";
import PeriodSetting from "../dialog/periodSetting.vue";

const router = useRouter();
const { proxy } = getCurrentInstance();

const organizationOptions = ref([]);
// 费率列表
const gridData = ref([]);

const batchNumList = ref([]);

const data = reactive({
  queryParams: {
    batchNumList: undefined,
    pageNum: 1,
    pageSize: 10,
  },
});
const total = ref(0);
const open = ref(false);

const { queryParams } = toRefs(data);

const loading = ref(false);
const rateList = ref([]);

//获取产品列表
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  getCount(req).then((res) => {
    total.value = res.total || 0;
    rateList.value = res.rows || [];
  }).finally(() => loading.value = false);
}

// 获取费率列表
function beforeEnter(batchNum) {
  getBatchNum({ batchNum }).then((res) => {
    gridData.value = res.data || [];
  });
}
// 选择机构
function nodeCheck(data, node) {
  queryParams.value.batchNumList = node.checkedKeys.filter((item) => item).join(",");
  getList();
}

// 选择批次
function handleSelectionChange(selection) {
  batchNumList.value = selection.map((item) => item.batchNum);
}


// 查看操作记录
function queryRord(batchNum) {
  router.push({ path: "/finance/settlement-setting/record/" + batchNum });
}

//获取下拉树
function getTreeselect() {
  transferorQuery().then((res) => {
    organizationOptions.value = res.data.map((item) => {
      item = {
        ...item,
        ownId: item.ownId,
        ownName: item.ownName,
        id: item.ownId,
      };
      item.batchNumList = [];
      item.list &&
        item.list.forEach((v) => {
          const obj = {
            id: v,
            ownId: v,
            ownName: v,
            batchNum: v,
          };
          item.batchNumList.push(obj);
        });
      return item;
    });
  });
}

//弹窗
function handleSetting(title, batchNum) {
  const data = { title, batchNum, batchNumList: batchNum ? [batchNum] : batchNumList.value }
  proxy.$refs['PeriodSettingRef'].openDialog(data)
}

getTreeselect();
</script>

<style lang="scss" scoped>
.hint {
  color: #b8741a;
  display: flex;
  align-items: center;
  margin-bottom: 30px;

  .hint-content {
    margin-left: 3px;
  }
}

.head-container {
  width: 100%;
}

.head-container-title {
  margin-bottom: 10px;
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
  white-space: nowrap; /* 确保文本在一行内显示 */
  overflow: hidden; /* 隐藏溢出的内容 */
  text-overflow: ellipsis; /* 使用省略号表示文本溢出 */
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
