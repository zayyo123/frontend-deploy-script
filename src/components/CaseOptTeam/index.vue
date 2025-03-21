<template>
  <div class="wrap">
    <el-row class="mt10" :gutter="20">
      <el-col :span="6">
        <el-input class="mb8" v-model="filterText" placeholder="请输入关键字" />
        <el-tree ref="treeRef" class="filter-tree" show-checkbox :data="data" :props="defaultProps"
          :expand-on-click-node="false" check-on-click-node :render-after-expand="false" node-key="id"
          @check-change="getChecked" :filter-node-method="filterNode" />
      </el-col>
      <el-col :span="18">
        <div class="text-left" style="line-height: 32px">
          已选公司（{{ tableList.length }}）
        </div>
        <el-table :data="tableList" border>
          <el-table-column label="机构名称" prop="teamName" align="center" />
          <el-table-column :label="colLable" align="center" width="150px">
            <template #default="{ row }">
              <el-input v-if="isjointDebt" v-model="row.jointDebNumber" placeholder="请输入共债人数" />
              <el-input v-else-if="type === 1" v-model="row.caseNum" placeholder="请输入案件数量" class="topbut botbut"
                type="number" />
              <el-input v-else-if="type === 2" v-model="row.caseNumPercentage" v-inputMoney placeholder="请输入案件数量(%)" />
              <el-input v-else-if="type === 3" v-model="row.caseMoney" v-inputMoney placeholder="请输入案件金额" />
              <el-input v-else-if="type === 4" v-model="row.caseMoneyPercentage" v-inputMoney
                placeholder="请输入案件金额(%)" />
            </template>
          </el-table-column>

          <el-table-column label="委案批次号" align="center">
            <template #default="{ row }">
              <el-input v-model="row.entrustingCaseBatchNum" />
            </template>
          </el-table-column>
          <el-table-column label="委案时间" align="center">
            <template #header>
              <el-tooltip effect="dark" content="委案时间即预分案时间，填写后案件会在委案时间进行委案，未填写时案件会在委案审批通过后立即委案。" placement="top">
                <span>
                  <el-icon color="#f59a24">
                    <QuestionFilled />
                  </el-icon>
                  委案时间</span>
              </el-tooltip>
            </template>
            <template #default="{ row }">
              <el-date-picker v-model="row.entrustingCaseDate" value-format="YYYY-MM-DD" type="date" placeholder="请选择时间"
                style="width: auto" :disabledDate="disabledDate" />
            </template>
          </el-table-column>
          <el-table-column label="退案时间" align="center">
            <template #default="{ row }">
              <el-date-picker v-model="row.returnCaseDate" value-format="YYYY-MM-DD" type="date" placeholder="请选择时间"
                style="width: auto" :disabledDate="disabledDate" />
            </template>
          </el-table-column>
          <el-table-column label="回款目标" align="center" width="200px">
            <template #default="{ row, $index }">
              <el-input style="width: 80%" class="topbut botbut" placeholder="请输入回款目标" type="number" step="0.001"
                @change="handleTargetBackMoney($event, $index)" v-model="row.targetBackMoney" /><span
                class="ml10">%</span>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { getTreeNodeLevel } from "@/api/team/team";
const { proxy } = getCurrentInstance();
const typeFileds = [
  "",
  "caseNum",
  "caseNumPercentage",
  "caseMoney",
  "caseMoneyPercentage",
]; //提交数据key
const numKey = ["", "assignedNum", "", "assignedMoney"]; //被分配数据量额度key

const props = defineProps({
  type: {
    required: true,
    type: Number,
  },
  queryRes: {
    type: Object,
  },
  isjointDebt: {
    type: Boolean,
    default: false,
  },
});

const filterText = ref("");
const defaultProps = {
  children: "children",
  label: "label",
};
const data = ref([]); //树结构
const filterData = ref([]);//树结构
const tableList = ref([]);
const totalData = ref(0); //分配总量数值

watch(
  filterText,
  (val) => {
    filterData.value = [];
    filterDataFun(data.value, filterText.value);
    proxy.$refs["treeRef"].filter(val);
    nextTick(() => {
      if (tableList.value.length == 0) {
        proxy.$refs["treeRef"].setCheckedKeys([]);
      } else {
        proxy.$refs["treeRef"].setCheckedKeys([]);
        tableList.value.forEach((item) => {
          proxy.$refs["treeRef"].setChecked(item.id, true);
        });
      }
    });
  },
  { deep: true }
);

// 获取员工数据
function filterDataFun(data, value) {
  data.forEach((i1) => {
    if (i1.id.indexOf("Dept:") == -1 && i1.label.indexOf(value) !== -1) {
      filterData.value.push(i1);
    }
    if (Array.isArray(i1.children) && i1.children.length > 0) {
      filterDataFun(i1.children, value);
    }
  });
}

//机构过滤
const filterNode = (value, treeData) => {
  return !value || treeData.label.indexOf(value) !== -1;
};

watch(props, (newval) => {
  //分配模式切换，数据变动
  if (props.isjointDebt) {
    totalData.value = newval.queryRes.jointDebtNum;
  } else if (newval.type == 2 || newval.type == 4) {
    totalData.value = 100;
  } else {
    totalData.value = newval.queryRes[numKey[newval.type]];
  }
  autoWrite(newval);
});

//自动分配数量
function autoWrite(newval) {
  let amount = tableList.value.length;
  if (amount > 0) {
    let average = Math.trunc(totalData.value / amount);
    let leftover = totalData.value % amount;
    tableList.value.forEach((item, index) => {
      if (props.isjointDebt) {
        //共债
        item.caseNum = undefined;
        item.caseNumPercentage = undefined;
        item.caseMoney = undefined;
        item.caseMoneyPercentage = undefined;

        item.jointDebNumber = 0;
        item.jointDebNumber += average;
        if (leftover >= 1) {
          item.jointDebNumber++;
          leftover--;
        }
      } else {
        newval.type == 1 || (item.caseNum = undefined);
        newval.type == 2 || (item.caseNumPercentage = undefined);
        newval.type == 3 || (item.caseMoney = undefined);
        newval.type == 4 || (item.caseMoneyPercentage = undefined);

        item[typeFileds[newval.type]] = 0;
        item[typeFileds[newval.type]] += average;
        if (leftover >= 1) {
          item[typeFileds[newval.type]]++;
          leftover--;
        }
      }
    });
  }
}

//表格label
const colLable = computed(() => {
  let title = props.isjointDebt
    ? "共债人数"
    : props.type == 1 || props.type == 2
      ? "案件数量"
      : "案件金额";
  title += props.isjointDebt ? "" : props.type == 2 || props.type == 4 ? "(%)" : "";
  if (!props.isjointDebt) {
    tableList.value.map((item) => {
      typeFileds.map((list, index) => {
        if (index > 0) {
          item[list] = index == props.type ? item[list] : undefined;
        }
      });
    });
  }
  return title;
});

getTreeNodeLevel().then((res) => {
  data.value = res.data;
});

//获取选中节点
function getChecked(node, ischecked) {
  if (node.id.indexOf("temd") > -1) {
    if (ischecked) {
      //选中状态
      let obj;
      obj =
        filterData.value.length == 0
          ? JSON.parse(JSON.stringify(node))
          : filterData.value.find((item) => item.id == node.id);
      if (!obj) return false;
      typeFileds.map((item) => {
        obj[item] = undefined;
      });
      obj.teamName = node.label;
      var toDay = new Date();
      var year = toDay.getFullYear(); //年
      var month =
        toDay.getMonth() + 1 < 10 ? "0" + (toDay.getMonth() + 1) : toDay.getMonth() + 1; //月
      var data = toDay.getDate() < 10 ? "0" + toDay.getDate() : toDay.getDate(); //日
      var hour = toDay.getHours() < 10 ? "0" + toDay.getHours() : toDay.getHours(); //时
      var minute =
        toDay.getMinutes() < 10 ? "0" + toDay.getMinutes() : toDay.getMinutes(); //分
      var second =
        toDay.getSeconds() < 10 ? "0" + toDay.getSeconds() : toDay.getSeconds(); //秒
      obj.entrustingCaseBatchNum =
        node.id.split(":")[1] + `${year}${month}${data}${hour}${minute}${second}`; //委案批次
      obj.returnCaseDate = undefined; //退案时间
      obj.targetBackMoney = undefined; //回款目标
      obj.jointDebNumber = undefined; //共债人数
      tableList.value.push(obj);
    } else {
      //取消选中
      tableList.value.map((item, index) => {
        if (item.id === node.id) {
          tableList.value.splice(index, 1);
        }
      });
    }
  }
  autoWrite(props);
}

// 校验输入回款目标
function handleTargetBackMoney(value, index) {
  if (+value < 0) {
    proxy.$modal.msgWarning("回款目标不能为负数");
    tableList.value[index].targetBackMoney = undefined;
    return false;
  }
  if (value.indexOf(".") != -1 && value.split(".")[1].length > 3) {
    proxy.$modal.msgWarning("回款目标只能保留三位小数");
    return false;
  }
  tableList.value[index].targetBackMoney = value;
}

//验证数据
function validate() {
  return new Promise((reslove) => {
    let key = typeFileds[props.type];
    let num = 0;
    try {
      if (tableList.value.length === 0) {
        proxy.$modal.msgWarning("请选择左侧机构！");
        reslove(false);
        throw new Error("请选择左侧机构！");
      }
      if (props.isjointDebt) {
        key = "jointDebNumber";
      }
      //获取共债人数
      let joinPeople = 0;
      tableList.value.forEach((item) => {
        if (item[key] == 0) {
          proxy.$modal.msgWarning("请填写大于0的整数！");
          reslove(false);
          throw new Error("请填写大于0的整数！");
        }
        if (props.isjointDebt) {
          joinPeople += Number(item.jointDebNumber) || 0;
          console.log(item.jointDebNumber);
          console.log(joinPeople);
          if (joinPeople > totalData.value) {
            proxy.$modal.msgWarning("填写的共债人数大于总共债人数！");
            reslove(false);
          }
        }
        if (!item[key]) {
          proxy.$modal.msgWarning("请将表格数据填写完整！");
          reslove(false);
          throw new Error("请将表格数据填写完整！");
        } else if (key == "caseNum") {
          const reg = /^[0-9]*[1-9][0-9]*$/;
          if (!reg.test(item[key])) {
            proxy.$modal.msgWarning("请输入正整数！");
            reslove(false);
            throw new Error("请输入正整数！");
          } else {
            num += item[key] * 1;
          }
        } else if (
          key == "caseNumPercentage" ||
          key == "caseMoneyPercentage" ||
          key == "caseMoney"
        ) {
          num += item[key] * 1;
        }
        if (!item.returnCaseDate) {
          proxy.$modal.msgWarning("请选择退案时间！");
          reslove(false);
          throw new Error("请选择退案时间！");
        }
        if (!item.targetBackMoney) {
          proxy.$modal.msgWarning("请输入回款目标");
          reslove(false);
          throw new Error("请输入回款目标");
        }
        if (item.targetBackMoney) {
          if (+item.targetBackMoney < 0) {
            proxy.$modal.msgWarning("回款目标不能为负数");
            reslove(false);
            throw new Error("回款目标不能为负数");
          }
          const reg = /^[0-9]+(\.[0-9]{1,3})?$|^0+[0-9]+(\.[0-9]{1,3})?$/;
          if (!reg.test(item.targetBackMoney)) {
            proxy.$modal.msgWarning("回款目标请输⼊正确的格式，只能保留三位小数");
            reslove(false);
            throw new Error("回款目标请输⼊正确的格式，只能保留两位小数");
          }
        }
        item.teamId = item.id.split(":")[1];
      });
    } catch (error) {
      if (error.message) {
        throw error;
      }
    }
    if (num > totalData.value) {
      if (key === "caseNum" || key === "caseNumPercentage") {
        proxy.$modal.msgWarning("可分配案件案件不够了～");
      } else {
        proxy.$modal.msgWarning("案件金额大于可分配的案件总金额～");
      }
      reslove(false);
    } else {
      reslove(true);
    }
  });
}

//数据暴露
async function exposeData() {
  let res = await validate();
  if (!res) return false;
  return new Promise((reslove) => {
    reslove(tableList.value);
  });
}

function disabledDate(time) {
  return time < Date.now(); // 禁止选择今天之前的日期
}

defineExpose({
  exposeData,
});
</script>

<style scoped>
.wrap {
  min-height: 300px;
  padding-bottom: 20px;
}
</style>
<style>
.topbut input::-webkit-outer-spin-button,
.topbut input::-webkit-inner-spin-button {
  -webkit-appearance: none;
}

.topbut input[type="number"] {
  -moz-appearance: textfield;
}

.botbut inpit {
  border: none;
}
</style>
