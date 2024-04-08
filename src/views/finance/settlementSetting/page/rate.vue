<template>
  <div>
    <div class="hint">
      <el-icon><Warning /></el-icon>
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
          <el-tree
            :data="organizationOptions"
            :props="{ label: 'ownName', children: 'batchNumList' }"
            :expand-on-click-node="false"
            v-loading="loading"
            node-key="batchNum"
            ref="assetsTreeRef"
            default-expand-all
            show-checkbox
            @check="nodeCheck"
          />
        </div>
      </el-col>
      <!-- 右侧转让方树结构 End -->
      <el-col :span="20" :xs="24" v-show="rateList?.length > 0">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" :loading="loading" :disabled="batchNumList.length == 0" v-hasPermi="['finance:settlementSetting:rate:batchSetting']" @click="handleSetting('批量设置')" > 批量设置 </el-button>
          </el-col>
        </el-row>

        <el-table v-loading="loading" ref="multipleTableRef" @selection-change="handleSelectionChange" :data="rateList" >
          <el-table-column type="selection" width="55" />
          <el-table-column label="批次号" prop="batchNum" key="batchNum" align="center" />
          <el-table-column label="案件数量" prop="number" key="number" align="center"
          >
            <template #default="{ row }">
              {{ proxy.formatAmountWithComma(row.number || 0) }}
            </template>
          </el-table-column>
          <el-table-column label="费率" prop="rateSettingPojos" key="rateSettingPojos" align="center" >
            <template #default="scope">
              <div>
                <el-popover placement="bottom" :width="400" v-loading="loading" :ref="`popover-${scope.$index}`" trigger="click" @before-enter="beforeEnter(scope.row.batchNum)" >
                  <template #reference>
                    <el-button :loading="loading" :disabled="scope.row.rateButton == 1" type="text" > 查看 </el-button>
                  </template>
                  <el-table v-loading="loading" :data="gridData.rateSettingPojos" >
                    <el-table-column width="200" label="账期区间" align="center" >
                      <template #default="{ row }">
                        <div> M {{ row.accountStart }} ≤ X &lt; M {{ row.accountEnd }}； </div>
                      </template>
                    </el-table-column>
                    <el-table-column width="200" prop="rate" label="费率" align="center" >
                      <template #default="scope">
                        <div>{{ scope.row.rate }}%</div>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-popover>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="备注" prop="remarks" key="remarks" align="center" >
            <template #default="scope">
              <el-tooltip placement="top" v-if="scope.row?.remarks">
                <template #content>
                  <p style="max-width: 300px">{{ scope.row.remarks }}</p>
                </template>
                <div>
                  <span>{{
                    scope.row.remarks?.length > 10
                      ? `${scope.row.remarks?.substring(0, 10)}...`
                      : scope.row.remarks
                  }}</span>
                </div>
              </el-tooltip>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column label="操作记录" align="center">
            <template #default="{ row }">
              <div>
                <el-button type="text" :disabled="!checkPermi(['finance:settlementSetting:rate:optRecord']) || (!checkPermi(['finance:settlementSetting:rate:optRecord'])&&row.rateButton == 1) " :loading="loading" @click="queryRord(row.batchNum)" >
                  查看
                </el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="{ row }">
              <el-button type="text" :loading="loading" v-if="checkPermi(['finance:settlementSetting:rate:setting'])" @click="handleSetting('设置', row.batchNum)" >
                设置
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
      </el-col>
    </el-row>

    <!-- 设置/批量设置/编辑 -->
    <el-dialog :title="title" @close="cancel" v-model="open">
      <el-form :model="settingForm" :rules="rules" ref="settingRef" label-position="right" label-width="150px" >
        <el-form-item label="回款目标" prop="paymentTarget">
          <el-input type="number" v-model="settingForm.paymentTarget" placeholder="请输入" style="width: 320px" /> &nbsp;&nbsp;元
        </el-form-item>
        <el-form-item label="回款周期" prop="cycle" style="width: 470px">
          <el-date-picker
            class="payment-period"
            v-model="settingForm.cycle"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 320px"
            format="YYYY/MM/DD"
            @change="changeData"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="账期费率设置" prop="rateSettingPojos">
          <el-table v-loading="loading" :data="settingForm.rateSettingPojos" style="max-height: 35vh; overflow: auto" >
            <el-table-column label="账期区间" prop="ownerShortName" key="ownerShortName" align="center" width="350px" >
              <template #default="scope">
                M
                <el-input style="width: 70px" v-model=" settingForm.rateSettingPojos[scope.$index].accountStart " @blur="rateSettingMin(scope.$index, $event)" />
                ≤ 账期区间 &lt; M
                <el-input style="width: 70px" v-model=" settingForm.rateSettingPojos[scope.$index].accountEnd " @blur="rateSettingMax(scope.$index, $event)" />
              </template>
            </el-table-column>
            <el-table-column label="费率" prop="rate" key="rate" align="center">
              <template #default="scope">
                <el-input placeholder="请输入费率" v-model="settingForm.rateSettingPojos[scope.$index].rate" style="width: 100px" :ref="`rateRef${scope.$index}`" @blur="handleSateSetting(scope.$index, $event)" /> %
              </template>
            </el-table-column>
            <el-table-column align="center" label="操作">
              <template #default="scope">
                <el-button type="primary" :loading="subloading" v-if="scope.$index == 0" @click="addRateSetting" icon="Plus" > 增加 </el-button>
                <el-button icon="Minus" type="warning" :loading="subloading" v-if="scope.$index != 0" @click="delRateSetting(scope.$index)" > 删除 </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input type="textarea" v-model="settingForm.remarks" placeholder="请输入内容" maxlength="200" show-word-limit />
        </el-form-item>
      </el-form>
      <div class="explain">
        <div class="explain-left">说明：</div>
        <div class="explain-right">
          1、账期费率设置，点击添加按钮可以增加账期区间的设置，也可点击删除该区间；输入账期区间时请输入
          0或正整数；<br />
          2、输入费率时请注意格式，系统获取的是百分比；
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer text-center">
          <el-button type="primary" :loading="subloading" @click="submitForm">
            确 定
          </el-button>
          <el-button :loading="subloading" @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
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

const router = useRouter();
const { proxy } = getCurrentInstance();

const organizationOptions = ref([]);
// 费率列表
const gridData = ref([]);

const batchNumList = ref([]);

const settingForm = ref({
  paymentTarget: undefined,
  cycle: undefined,
  cycleStart: undefined,
  cycleEnd: undefined,
  remarks: undefined,
  batchNumList: [],
  rateSettingPojos: [
    {
      accountStart: undefined,
      accountEnd: undefined,
      rate: undefined,
    },
    {
      accountStart: undefined,
      accountEnd: undefined,
      rate: undefined,
    },
  ],
});
const data = reactive({
  rules: {
    paymentTarget: [
      { required: true, message: "请输入回款目标", trigger: "blur" },
      {
        pattern:
          /(^\d{1,18}(\.\d{1}))$|(^\d{1,17}(\.\d{2}))$|(^\d{1,16}(\.\d{3}))$|(^\d{1,15}(\.\d{4}))$|^\d{1,20}$/,
        message: "金额要大于0同时长度不能超过20位，小数点后面只能输入四位小数",
        trigger: "blur",
      },
    ],
    cycle: [{ required: true, message: "请输入回款周期", trigger: "blur" }],
    rateSettingPojos: [
      { required: true, message: "请输入账期费率设置", trigger: "blur" },
    ],
  },
  queryParams: {
    batchNumList: undefined,
    pageNum: 1,
    pageSize: 10,
  },
});
const subloading = ref(false);
const title = ref("");
const total = ref(0);
const open = ref(false);
const isAll = ref(false);

const { rules, queryParams } = toRefs(data);

const loading = ref(false);
const rateList = ref([]);

//获取产品列表
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
  getCount(req)
    .then((res) => {
      loading.value = false;
      total.value = res.total || 0;
      rateList.value = res.rows || [];
    })
    .catch(() => {
      loading.value = false;
    });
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
  isAll.value = true;
}

// 设置日期
function changeData(date) {
  settingForm.value.cycleStart = date[0];
  settingForm.value.cycleEnd = date[1];
}
// 增加账期费率
function addRateSetting() {
  if (settingForm.value.rateSettingPojos.length > 12) {
    proxy.$modal.msgWarning("最多只能添加12条");
    return false;
  }
  const rateSettingPojos =
    settingForm.value.rateSettingPojos[
      settingForm.value.rateSettingPojos.length - 1
    ];
  settingForm.value.rateSettingPojos.push({
    accountStart: rateSettingPojos.accountEnd,
    accountEnd: undefined,
    rate: undefined,
  });
}
// 删除账期费率
function delRateSetting(index) {
  settingForm.value.rateSettingPojos.splice(index, 1);
}

// 账期区间左边
function rateSettingMin(index, $event) {
  const period = settingForm.value.rateSettingPojos;
  period[index].sort = index;
  if (!$event.target.value) {
    proxy.$modal.msgWarning("请输入账期");
    return false;
  }
  if (!/^(0|[1-9][0-9]*)$/.test($event.target.value)) {
    period[index].accountStart = undefined;
    proxy.$modal.msgWarning("请输入账期区间时请输入 0 或正整数");
    return false;
  }
  if ($event.target.value.indexOf("--") > -1) {
    period[index].accountStart = undefined;
    proxy.$modal.msgWarning("不能输入--");
    return false;
  }
  // 判断输入的值是否大于 0
  // if (+$event.target.value < 0) {
  //   proxy.$modal.msgWarning("请输入账期区间时请输入 0 或正整数");
  //   period[index].accountStart = undefined;
  //   return false;
  // }
  if ( period[index].accountEnd && +period[index].accountStart > +period[index].accountEnd ) {
    period[index].accountStart = undefined;
    proxy.$modal.msgWarning("同区间，前面的值必须小于后面的值");
    return false;
  }
  // 判断 index 是否 等于 0
  if (index == 0) return false;
  if (period[index - 1].accountEnd == undefined && period[index].accountStart) {
    proxy.$modal.msgWarning("请输入上一个区间后面的值");
    period[index].accountStart = undefined;
    return false;
  }
  if (+period[index].accountStart != +period[index - 1].accountEnd) {
    proxy.$modal.msgWarning("相邻区间，前面的值必须等于上一个区间后面的值");
    period[index].accountStart = undefined;
    return false;
  }
  let flag = false;
  try {
    period.forEach((item, i) => {
      let accountStart =
        item.accountStart == undefined ? 0 : +item.accountStart;
      let accountEnd = item.accountEnd == undefined ? 0 : +item.accountEnd;
      if (item.accountStart != undefined && item.accountEnd != undefined) {
        if (accountStart > accountEnd) {
          proxy.$modal.msgWarning("同区间，前面的值必须小于后面的值");
          throw Error("同区间，前面的值必须小于后面的值");
        }
        if (i > 0) {
          accountStart =
            item.accountStart == undefined ? 0 : +item.accountStart;
          accountEnd = period[i - 1].accountEnd == undefined ? 0 : +period[i - 1].accountEnd;
          if (accountStart != accountEnd) {
            proxy.$modal.msgWarning(
              "相邻区间，前面的值必须等于上一个区间后面的值"
            );
            throw Error("相邻区间，前面的值必须等于上一个区间后面的值");
          }
        }
      }
      if (i > 0) {
        if (!period[i - 1].accountEnd && item.accountStart) {
          proxy.$modal.msgWarning("请输入上一个区间后面的值");
          throw Error("请输入上一个区间后面的值");
        }
      }
    });
  } catch (error) {
    flag = true;
    console.log(error);
  }

  if (flag) {
    return false;
  }
}

// 账期区间右边
function rateSettingMax(index, $event) {
  const period = settingForm.value.rateSettingPojos;
  period[index].sort = index;
  if (!$event.target.value) {
    proxy.$modal.msgWarning("请输入账期");
    return false;
  }
  if (!/^(0|[1-9][0-9]*)$/.test($event.target.value)) {
    proxy.$modal.msgWarning("请输入账期区间时请输入 0 或正整数");
    period[index].accountEnd = undefined;
    return false;
  }
  if ($event.target.value.indexOf("--") > -1) {
    proxy.$modal.msgWarning("不能输入--");
    return false;
  }
  if (period[index].accountStart == undefined) {
    proxy.$modal.msgWarning("请输入账期前面的值");
    period[index].accountEnd = undefined;
    return false;
  }
  // // 判断输入的值是否大于 0
  // if (+$event.target.value < 0) {
  //   proxy.$modal.msgWarning("请输入账期区间时请输入 0 或正整数");
  //   period[index].accountEnd = undefined;
  //   return false;
  // }

  if (index == 0 && period[index].accountStart == undefined) {
    proxy.$modal.msgWarning("请输入前面的值");
    period[index].accountEnd = undefined;
    return false;
  }
  // 判断相同的区间，后面的值是否大于前面的值
  if (+period[index].accountStart > +period[index].accountEnd) {
    proxy.$modal.msgWarning("同区间，前面的值必须小于后面的值");
    period[index].accountEnd = undefined;
    return false;
  }
  if ( index < period.length - 1 && period[index].accountEnd && period[index + 1].accountStart ) {
    if (period[index + 1].accountStart != period[index].accountEnd) {
      period[index].accountEnd = undefined;
      proxy.$modal.msgWarning("相邻区间，前面的值必须等于上一个区间后面的值");
      return false;
    }
  }
  if (period.length - 1 > index) {
    period[index + 1].accountStart = +$event.target.value;
  }

  let flag = false;
  try {
    // 查询前面的值是否存在问题
    period.forEach((item, i) => {
      let accountStart =
        item.accountStart == undefined ? 0 : +item.accountStart;
      let accountEnd = item.accountEnd == undefined ? 0 : +item.accountEnd;
      if (item.accountStart == undefined && item.accountEnd != undefined) {
        if (accountStart > accountEnd) {
          proxy.$modal.msgWarning("同一区间，后面的值必须大于前面的值");
          throw Error("同一区间，后面的值必须大于前面的值");
        }
      }

      if (item.accountStart != undefined && item.accountEnd != undefined) {
        // 判断同一区间，前面的值是否大于后面的值
        if (accountStart > accountEnd) {
          proxy.$modal.msgWarning("同一区间，后面的值必须大于前面的值");
          throw Error("同一区间，后面的值必须大于前面的值");
        }
        // 判断下标是否大于 0
        if (i > 0) {
          accountStart = item.accountStart;
          accountEnd =
            period[i - 1].accountEnd == undefined
              ? 0
              : period[i - 1].accountEnd;
          // 判断相邻区间，下一个区间前面的值大于相等上一个区间的后面的值
          if (item.accountStart != undefined && +accountStart != +accountEnd) {
            proxy.$modal.msgWarning( "相邻区间，前面的值必须等于上一个区间后面的值" );
            throw Error("相邻区间，前面的值必须等于上一个区间后面的值");
          }
        }
      }
    });
  } catch (error) {
    flag = true;
  }
  if (flag) {
    return false;
  }
}

// 费率设置
function handleSateSetting(index, e) {
  const value = e.target.value;
  if (!value) {
    proxy.$modal.msgWarning("请输入账期");
    return false;
  }
  const period = settingForm.value.rateSettingPojos;
  if (!/^([1-9][0-9]*)+(.[0-9]{1,4})?$/.test(value)) {
    proxy.$modal.msgWarning("请输入数字,最多可保留四位小数");
    period[index].rate = undefined;
    proxy.$refs[`rateRef${index}`].focus();
    return false;
  }
  if (value.indexOf("--") > -1) {
    proxy.$modal.msgWarning("不能输入--");
    return false;
  }
  if (+value < 0) {
    proxy.$modal.msgWarning("费率不能小于0，请重新输入");
    period[index].rate = undefined;
    proxy.$refs[`rateRef${index}`].focus();
    return false;
  }
  if (+value > 100) {
    proxy.$modal.msgWarning("费率不能超过100，请重新输入");
    period[index].rate = undefined;
    proxy.$refs[`rateRef${index}`].focus();
    return false;
  }
  // if (value.indexOf(".") > -1 && value.split(".")[1].length > 2) {
  //   proxy.$modal.msgWarning("小数点保留两位");
  //   period[index].rate = undefined;
  //   proxy.$refs[`rateRef${index}`].focus();
  //   return false;
  // }
  // const sum = settingForm.value.rateSettingPojos.reduce(
  //   (sum, item) => (sum += +(item.rate || 0)),
  //   0
  // );
  // if (sum > 100) {
  //   proxy.$modal.msgWarning("费率总和不能超过100，请输入在100以内");
  //   proxy.$refs[`rateRef${index}`].focus();
  //   settingForm.value.rateSettingPojos[index].rate = undefined;
  // } else {
  //   settingForm.value.rateSettingPojos[index].rate = value;
  // }
}

// 添加/修改转让方提交按钮
function submitForm() {
  proxy.$refs["settingRef"].validate((valid) => {
    if (valid) {
      let flag = false;
      const period = settingForm.value.rateSettingPojos;
      try {
        period.forEach((item, index) => {
          if (item.accountStart == undefined || item.accountEnd == undefined) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，请输入账期区间` );
            throw Error(`账期费率设置第${index + 1}条，请输入账期区间`);
          }
          if (item.rate == undefined) {
            proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，请输入费率`);
            throw Error(`账期费率设置第${index + 1}条，请输入费率`);
          }
          const reg = /^(0|[1-9][0-9]*)$/;
          if ((!item.accountStart && item.accountStart != 0) || (!item.accountEnd && item.accountEnd != 0)) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，请输入账期` );
            throw Error( `账期费率设置第${index + 1}条，请输入账期` );
          }
          if (!reg.test(item.accountStart) || !reg.test(item.accountEnd)) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，账期不是 0 或正整数，请重新输入` );
            throw Error( `账期费率设置第${index + 1}条，账期不是数字，请重新输入` );
          }
          if (!/^([1-9][0-9]*)+(.[0-9]{1,4})?$/.test(item.rate)) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，费率不是数字，请重新输入` );
            throw Error( `账期费率设置第${index + 1}条，费率不是数字，请重新输入` );
          }
          if (typeof item.rate == "string" && item.rate.indexOf("--") > -1) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，费率不能输入--` );
            throw Error(`账期费率设置第${index + 1}条，费率不能输入--`);
          }
          if (
            (typeof item.accountStart == "string" && item.accountStart.indexOf("--") > -1)||
            (typeof item.accountEnd == "string" && item.accountEnd.indexOf("--") > -1)
          ) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，账期不能输入--` );
            throw Error(`账期费率设置第${index + 1}条，账期不能输入--`);
          }

          if (+item.rate < 0) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，费率不能小于0，请重新输入` );
            throw Error( `账期费率设置第${index + 1}条，费率不能小于0，请重新输入` );
          }
          if (+item.rate > 100) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，费率超过100，请重新输入` );
            throw Error( `账期费率设置第${index + 1}条，费率超过100，请重新输入` );
          }
          if (+item.accountStart > +item.accountEnd) {
            proxy.$modal.msgWarning( `账期费率设置第${index + 1}条，前面的值不能大于后面的值` );
            throw Error( `账期费率设置第${index + 1}条，前面的值不能大于后面的值` );
          }
          if (index > 0) {
            if (!period[index - 1].accountEnd && item.accountStart) {
              proxy.$modal.msgWarning("请输入上一个区间后面的值");
              throw Error("请输入上一个区间后面的值");
            }
            if (+period[index - 1].accountEnd != +period[index].accountStart) {
              proxy.$modal.msgWarning( "相邻区间，前面的值必须大于等于上一区间后面的值" );
              throw Error("相邻区间，前面的值必须大于等于上一区间后面的值");
            }
          }
        });
      } catch (error) {
        console.log(692, error);
        flag = true;
      }

      // const sum = period.reduce((total, item) => (total += +item.rate || 0), 0);
      // if (sum > 100) {
      //   proxy.$modal.msgWarning("费率总和不能超过100，请输入在100以内");
      //   flag = sum > 100;
      // }
      if (flag) {
        console.log(flag);
        return false;
      }
      subloading.value = true;
      loading.value = true;
      const req = JSON.parse(JSON.stringify(settingForm.value));
      req.batchNumList = isAll.value ? batchNumList.value : req.batchNumList;
      insertRateSetting(req)
        .then((res) => {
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

// 查看操作记录
function queryRord(batchNum) {
  router.push({ path: "/finance/settlement-setting/record/" + batchNum });
}

//重置表单
function reset() {
  proxy.resetForm("settingRef");
  console.log(batchNumList.value);
  settingForm.value = {
    paymentTarget: undefined,
    cycle: undefined,
    remarks: undefined,
    cycleStart: undefined,
    cycleEnd: undefined,
    batchNumList: [],
    rateSettingPojos: [
      {
        accountStart: undefined,
        accountEnd: undefined,
        rate: undefined,
      },
      {
        accountStart: undefined,
        accountEnd: undefined,
        rate: undefined,
      },
    ],
  };
}

//取消按钮
function cancel() {
  open.value = false;
  subloading.value = false;
  loading.value = false;
  reset();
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
function handleSetting(value, batchNum) {
  title.value = value;
  open.value = true;
  if (batchNum) {
    settingForm.value.batchNumList = [batchNum];
    isAll.value = false;
    getBatchNum({ batchNum }).then((res) => {
      if (res.data) {
        settingForm.value.paymentTarget = res.data.paymentTarget;
        settingForm.value.rateSettingPojos = res.data.rateSettingPojos;
        settingForm.value.remarks = res.data.remarks;
        settingForm.value.cycleStart = res.data.cycleStart;
        settingForm.value.cycleEnd = res.data.cycleEnd;
        settingForm.value.cycle = [res.data.cycleStart, res.data.cycleEnd];
      }
    });
  }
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
  width: 325px;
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
