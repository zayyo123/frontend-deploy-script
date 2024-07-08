<template>
  <div class="wrap">
    <el-row class="mt10" :gutter="20">
      <el-col :span="6">
        <el-input class="mb8" v-model="filterText" placeholder="请输入关键字" />
        <el-tree
          ref="treeRef"
          class="filter-tree"
          show-checkbox
          :data="data"
          :props="defaultProps"
          :expand-on-click-node="false"
          check-on-click-node
          :render-after-expand="false"
          node-key="id"
          @check-change="getChecked"
          :filter-node-method="filterNode"
        />
      </el-col>
      <el-col :span="18">
        <div class="text-left" style="line-height: 32px">
          已选公司（{{ tableList.length }}）
        </div>
        <el-table :data="tableList" border style="max-height: 280px; overflow: auto">
          <el-table-column label="机构名称" prop="teamName" align="center" />
          <el-table-column :label="colLable" align="center" width="150px">
            <template #default="scope">
              <el-input
                v-model="scope.row.casePercentage"
                v-inputMoney
                :placeholder="`请输入${colLable}`"
              />
            </template>
          </el-table-column>
          <!-- <el-table-column label="回款目标" align="center" width="200px">
            <template #default="scope">
              <el-input
                style="width: 80%"
                class="topbut botbut"
                placeholder="请输入回款目标"
                type="number"
                step="0.001"
                @change="handleTargetBackMoney($event, scope.$index)"
                v-model="scope.row.targetBackMoney"
              /><span class="ml10">%</span>
            </template>
          </el-table-column> -->
          <el-table-column label="接案周期" align="center">
            <template #default="scope">
              <span v-if="scope.row.cycle && scope.row.cycleUnit"
                >{{ scope.row.cycle }}{{ scope.row.cycleUnit }}</span
              >
              <span v-else>--</span>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { getTeamTree } from "@/api/team/team";
import { getTeamAcceptRule } from "@/api/workExamine/parameter";
const { proxy } = getCurrentInstance();
const typeFileds = ["casePercentage"];
const editType = ref(0);
const props = defineProps({
  type: {
    required: true,
    type: Number,
  },
});

const filterText = ref("");
const defaultProps = {
  children: "children",
  label: "label",
};
const data = ref([]); //树结构
const tableList = ref([]);
const totalData = ref(0); //分配总量数值

const filterData = ref([]);

watch(filterText, (val) => {
  proxy.$refs["treeRef"].filter(val);
});

watch(props.type, (newval) => {
  //分配模式切换，数据变动
  totalData.value = 100;
  autoWrite(newval);
});

watch(
  () => tableList.value.length,
  () => {
    if (editType.value == 0) {
      totalData.value = 100;
      autoWrite(props.type);
    } else {
      editType.value = 0;
    }
  },
  { deep: false }
);

//自动分配数量
function autoWrite(newval) {
  let amount = tableList.value.length;
  if (amount > 0) {
    let average = Math.trunc(totalData.value / amount);
    let leftover = totalData.value % amount;
    tableList.value.forEach((item, index) => {
      item.casePercentage = undefined;
      item["casePercentage"] = 0;
      item["casePercentage"] += average;
      if (leftover >= 1) {
        item["casePercentage"]++;
        leftover--;
      }
    });
    console.log(tableList.value);
  }
}

//表格label
const colLable = computed(() => {
  let title =
    props.type == 1
      ? "户数百分比(%)"
      : props.type == 2
      ? "金额百分比(%)"
      : "数量百分比(%)";
  // if (!props.isjointDebt) {
  //   tableList.value.map((item) => {
  //     typeFileds.map((list, index) => {
  //       item[list] = index == props.type ? item[list] : undefined;
  //     });
  //   });
  // }
  return title;
});

getTeamTree().then((res) => {
  data.value = res.data;
});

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
      obj.targetBackMoney = 100; //回款目标
      obj.id = node.id.split(":")[1];
      obj.teamId = node.id.split(":")[1];
      let req = {
        teamId: node.id.split(":")[1],
      };
      if (!tableList.value.some((item, index) => item.teamId == node.id.split(":")[1])) {
        getTeamAcceptRule(req)
          .then((res) => {
            obj.cycleUnit = res.data?.cycleUnit;
            obj.cycle = res.data?.cycle;
            tableList.value.push(obj);
          })
          .catch((error) => {
            tableList.value.push(obj);
          });
      }
      //查询接案周期
    } else {
      //取消选中
      tableList.value.map((item, index) => {
        if (item.teamId == node.id.split(":")[1]) {
          tableList.value.splice(index, 1);
        }
      });
    }
  }
  // autoWrite(props);
}

// 校验输入回款目标
// function handleTargetBackMoney(value, index) {
//   if (+value < 0) {
//     proxy.$modal.msgWarning("回款目标不能为负数");
//     tableList.value[index].targetBackMoney = undefined;
//     return false;
//   }
//   if (value.indexOf(".") != -1 && value.split(".")[1].length > 3) {
//     proxy.$modal.msgWarning("回款目标只能保留三位小数");
//     return false;
//   }
//   tableList.value[index].targetBackMoney = value;
// }

//选择节点
function checkedNode(decisionNodeTeams) {
  console.log(decisionNodeTeams);
  if (decisionNodeTeams?.length > 0) {
    let checkedList = decisionNodeTeams.map((item) => `temd:${item.teamId}`);
    proxy.$refs["treeRef"].setCheckedKeys(checkedList, true);
    totalData.value = 100;
    editType.value = 1;
    tableList.value = decisionNodeTeams;
  }
}

//验证数据
function validate() {
  return new Promise((reslove) => {
    let key = typeFileds[0];
    let num = 0;
    try {
      if (tableList.value.length === 0) {
        proxy.$modal.msgWarning("请选择左侧机构！");
        reslove(false);
        throw new Error("请选择左侧机构！");
      }
      //获取列表信息
      tableList.value.forEach((item) => {
        if (item[key] == 0) {
          proxy.$modal.msgWarning("请填写大于0的整数！");
          reslove(false);
          throw new Error("请填写大于0的整数！");
        }
        console.log(item);
        if (!item[key]) {
          proxy.$modal.msgWarning("请将表格数据填写完整！");
          reslove(false);
          throw new Error("请将表格数据填写完整！");
        } else if (key == "casePercentage") {
          num += item[key] * 1;
        }
        // if (!item.targetBackMoney) {
        //   proxy.$modal.msgWarning("请输入回款目标");
        //   reslove(false);
        //   throw new Error("请输入回款目标");
        // }
        // if (item.targetBackMoney) {
        //   if (+item.targetBackMoney < 0) {
        //     proxy.$modal.msgWarning("回款目标不能为负数");
        //     reslove(false);
        //     throw new Error("回款目标不能为负数");
        //   }
        //   const reg = /^[0-9]+(\.[0-9]{1,3})?$|^0+[0-9]+(\.[0-9]{1,3})?$/;
        //   if (!reg.test(item.targetBackMoney)) {
        //     proxy.$modal.msgWarning("回款目标请输⼊正确的格式，只能保留三位小数");
        //     reslove(false);
        //     throw new Error("回款目标请输⼊正确的格式，只能保留两位小数");
        //   }
        // }
        item.teamId =
          item.id?.toString().indexOf(":") > -1 ? item.id?.split(":")[1] : item.teamId;
      });
    } catch (error) {
      if (error.message) {
        throw error;
      }
    }
    if (num > totalData.value) {
      proxy.$modal.msgWarning("可分配案件案件不够了～");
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

defineExpose({
  exposeData,
  checkedNode,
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
